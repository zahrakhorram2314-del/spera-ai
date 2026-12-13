import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AnalysisMode,
  ChatMessage,
  Conversation,
  Language,
  RiskLevel,
  SecurityReport,
  UserPreferences,
} from '../types/spera';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore connection check failed: client appears offline.');
    }
  }
}

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function ensureUserProfile(
  user: User,
  defaultLanguage: Language
): Promise<UserPreferences> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        preferredLanguage: data.preferredLanguage === 'fa' ? 'fa' : 'en',
        saveHistoryEnabled: Boolean(data.saveHistoryEnabled),
      };
    }
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName: clampString(user.displayName || 'Mana Guard User', 120),
      email: clampString(user.email || 'user@example.com', 200),
      preferredLanguage: defaultLanguage,
      saveHistoryEnabled: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL && user.photoURL.length <= 500) {
      payload.photoURL = user.photoURL;
    }
    await setDoc(ref, payload);
    return {
      preferredLanguage: defaultLanguage,
      saveHistoryEnabled: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: Partial<UserPreferences>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (prefs.preferredLanguage) {
      updatePayload.preferredLanguage = prefs.preferredLanguage;
    }
    if (typeof prefs.saveHistoryEnabled === 'boolean') {
      updatePayload.saveHistoryEnabled = prefs.saveHistoryEnabled;
    }
    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadUserConversations(uid: string): Promise<Conversation[]> {
  const path = 'conversations';
  try {
    const q = query(
      collection(db, 'conversations'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? 'Security Consultation'),
          language: (data.language === 'fa' ? 'fa' : 'en') as Language,
          mode: (data.mode as AnalysisMode) ?? 'standard',
          lastRiskLevel: (data.lastRiskLevel as RiskLevel) ?? 'NONE',
          messageCount: Number(data.messageCount ?? 0),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
          messages: [],
        };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadConversationMessages(
  uid: string,
  conversationId: string
): Promise<ChatMessage[]> {
  const path = `conversations/${conversationId}/messages`;
  try {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          role: (data.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
          content: String(data.content ?? ''),
          calmModeTriggered: Boolean(data.calmModeTriggered),
          riskLevel: (data.riskLevel as RiskLevel) ?? 'NONE',
          attachmentName: data.attachmentName ? String(data.attachmentName) : undefined,
          analyzedUrl: data.analyzedUrl ? String(data.analyzedUrl) : undefined,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        };
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function persistConversationAndMessages(
  uid: string,
  conversation: Conversation,
  newMessages: ChatMessage[],
  isNewConversation: boolean
): Promise<void> {
  const path = `conversations/${conversation.id}`;
  try {
    const convRef = doc(db, 'conversations', conversation.id);
    if (isNewConversation) {
      await setDoc(convRef, {
        ownerId: uid,
        title: clampString(conversation.title || 'Security Consultation', 160),
        language: conversation.language,
        mode: conversation.mode,
        lastRiskLevel: conversation.lastRiskLevel,
        messageCount: Math.min(conversation.messageCount, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(convRef, {
        title: clampString(conversation.title || 'Security Consultation', 160),
        language: conversation.language,
        mode: conversation.mode,
        lastRiskLevel: conversation.lastRiskLevel,
        messageCount: Math.min(conversation.messageCount, 1000),
        updatedAt: serverTimestamp(),
      });
    }

    const batch = writeBatch(db);
    for (const msg of newMessages) {
      const msgRef = doc(db, 'conversations', conversation.id, 'messages', msg.id);
      const payload: Record<string, unknown> = {
        conversationId: conversation.id,
        ownerId: uid,
        role: msg.role,
        content: clampString(msg.content || '(Attachment / URL analysis)', 20000),
        calmModeTriggered: Boolean(msg.calmModeTriggered),
        riskLevel: msg.riskLevel ?? 'NONE',
        createdAt: serverTimestamp(),
      };
      if (msg.attachmentName) {
        payload.attachmentName = clampString(msg.attachmentName, 255);
      }
      if (msg.analyzedUrl) {
        payload.analyzedUrl = clampString(msg.analyzedUrl, 1000);
      }
      batch.set(msgRef, payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserConversation(conversationId: string): Promise<void> {
  const path = `conversations/${conversationId}`;
  try {
    await deleteDoc(doc(db, 'conversations', conversationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadUserReports(uid: string): Promise<SecurityReport[]> {
  const path = 'reports';
  try {
    const q = query(
      collection(db, 'reports'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          conversationId: String(data.conversationId ?? ''),
          title: String(data.title ?? 'Security Report'),
          riskLevel: (data.riskLevel as SecurityReport['riskLevel']) ?? 'SUSPICIOUS',
          summary: String(data.summary ?? ''),
          evidencePoints: Array.isArray(data.evidencePoints) ? data.evidencePoints.map(String) : [],
          manipulationTechniques: Array.isArray(data.manipulationTechniques)
            ? data.manipulationTechniques.map(String)
            : [],
          technicalIndicators: Array.isArray(data.technicalIndicators)
            ? data.technicalIndicators.map(String)
            : [],
          recommendedActions: Array.isArray(data.recommendedActions)
            ? data.recommendedActions.map(String)
            : [],
          uncertaintyNote: String(data.uncertaintyNote ?? ''),
          calmModeTriggered: Boolean(data.calmModeTriggered),
          language: (data.language === 'fa' ? 'fa' : 'en') as Language,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function persistSecurityReport(uid: string, report: SecurityReport): Promise<void> {
  const path = `reports/${report.id}`;
  try {
    await setDoc(doc(db, 'reports', report.id), {
      ownerId: uid,
      conversationId: report.conversationId,
      title: clampString(report.title, 160),
      riskLevel: report.riskLevel,
      summary: clampString(report.summary, 4000),
      evidencePoints: report.evidencePoints.slice(0, 12).map((s) => clampString(s, 400)),
      manipulationTechniques: report.manipulationTechniques.slice(0, 10).map((s) => clampString(s, 300)),
      technicalIndicators: report.technicalIndicators.slice(0, 15).map((s) => clampString(s, 350)),
      recommendedActions: report.recommendedActions.slice(0, 10).map((s) => clampString(s, 400)),
      uncertaintyNote: clampString(report.uncertaintyNote, 1500),
      calmModeTriggered: Boolean(report.calmModeTriggered),
      language: report.language,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteUserReport(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function persistFeedback(
  uid: string,
  feedbackId: string,
  conversationId: string,
  messageId: string,
  rating: 'helpful' | 'needs_improvement'
): Promise<void> {
  const path = `feedback/${feedbackId}`;
  try {
    await setDoc(doc(db, 'feedback', feedbackId), {
      ownerId: uid,
      conversationId,
      messageId,
      rating,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
