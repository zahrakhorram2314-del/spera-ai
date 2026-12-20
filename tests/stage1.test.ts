import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectStage1CriticalOverride, shouldUseStage1, buildStage1OutputInstruction } from '../server/speraPrompt.ts';
import { getStage1RiskLabel } from '../src/i18n/translations.ts';
import { buildStage1PlainCopyText } from '../src/components/AnalysisCard.tsx';

describe('Stage 1 safety and compatibility', () => {
  it('maps four actionable risk labels in English and Persian', () => {
    const cases = [['LOW','LOW','کم‌خطر'],['SUSPICIOUS','SUSPICIOUS','مشکوک'],['HIGH','HIGH','پرخطر'],['CRITICAL','CRITICAL','بحرانی']] as const;
    for (const [risk,en,fa] of cases) { assert.equal(getStage1RiskLabel(risk,'en').label,en); assert.equal(getStage1RiskLabel(risk,'fa').label,fa); }
  });
  it('forces extortion and threatening deadlines into Stage 1 and preserves evidence first', () => {
    assert.equal(detectStage1CriticalOverride('Someone is demanding money through sextortion.'),true);
    assert.equal(detectStage1CriticalOverride('They threatened to expose me by tonight or else.'),true);
    assert.match(buildStage1OutputInstruction('en'),/Preserve evidence before disruptive action/);
    assert.match(buildStage1OutputInstruction('fa'),/STAGE 1/);
  });
  it('separates Stage 1 from ordinary Threat Intelligence routing', () => {
    assert.equal(shouldUseStage1('fast_triage','Check this message'),true);
    assert.equal(shouldUseStage1('threat_intel','They are blackmailing me'),true);
    assert.equal(shouldUseStage1('threat_intel','Research the latest public CVE advisory'),false);
  });
  it('keeps copied Stage 1 label and visible explanation in parity', () => {
    const structured = { overallStatus:'وضعیت فوری', riskLevel:'CRITICAL' as const, responseStage:'STAGE_1' as const, stage1Explanation:'وضعیت ایمنی فوری است', stage1Limitations:'هویت فرستنده تأیید نشده است', calmModeTriggered:true, calmDeescalationMessage:'', whySuspicious:['تهدید صریح گزارش شده است'], manipulationTechniques:[], technicalIndicators:[], recommendedActions:['پیام اصلی را نگه دارید'], clarifyingQuestions:[], uncertaintyNote:'', documentSummary:'', reportTitle:'' };
    const copy=buildStage1PlainCopyText({label:'بحرانی'},structured,{uncertaintyTitle:'محدودیت بررسی',whySuspicious:'شواهد',recommendedActions:'اقدامات'});
    assert.match(copy,/^\[بحرانی\] وضعیت ایمنی فوری است/); assert.match(copy,/پیام اصلی را نگه دارید/);
  });
});
