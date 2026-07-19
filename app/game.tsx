"use client";

import { useEffect, useMemo, useState } from "react";
import { BeginnerAcademy } from "./academy";

type Mode = "offense" | "defense";
type Screen = "home" | "academy" | "stages" | "game";
type Phase = "call" | "result" | "finished";

type Hypothesis = { id: string; label: string; detail: string };
type Stage = {
  id: number;
  mode: Mode;
  title: string;
  tag: string;
  difficulty: 1 | 2 | 3;
  opponent: string;
  objective: string;
  target: number;
  situation: string;
  formations: string[];
  calls: string[];
  bestCall: string;
  neutralCall?: string;
  hypotheses: Hypothesis[];
  correctHypothesis: string;
  hiddenRules: string[];
  cues: string[];
  observations: string[];
};

type PlayResult = {
  yards: number;
  grade: 0 | 1 | 2;
  headline: string;
  observation: string;
  tactical: string;
  execution: string;
};

type Player = {
  id: string;
  label: string;
  side: Mode;
  x: number;
  y: number;
  role: string;
  description: string;
};

const OFFENSE_CALLS: Record<string, { jp: string; type: string }> = {
  "Inside Zone": { jp: "インサイドゾーン", type: "RUN" },
  "Outside Zone": { jp: "アウトサイドゾーン", type: "RUN" },
  "Quick Slant": { jp: "クイックスラント", type: "PASS" },
  Mesh: { jp: "メッシュ", type: "PASS" },
  "Four Verticals": { jp: "フォーバーティカル", type: "DEEP" },
  "Screen Pass": { jp: "スクリーンパス", type: "SCREEN" },
  "Play Action Boot": { jp: "プレーアクション・ブート", type: "PA" },
  "HB Draw": { jp: "HBドロー", type: "RUN" },
};

const DEFENSE_CALLS: Record<string, { jp: string; type: string }> = {
  "Cover 1 Robber": { jp: "カバー1・ロバー", type: "MAN" },
  "Cover 2 Zone": { jp: "カバー2・ゾーン", type: "ZONE" },
  "Cover 3 Buzz": { jp: "カバー3・バズ", type: "ZONE" },
  "Cover 4 Quarters": { jp: "クォーターズ", type: "ZONE" },
  "Nickel Blitz": { jp: "ニッケルブリッツ", type: "BLITZ" },
  "Run Blitz A-Gap": { jp: "Aギャップ・ランブリッツ", type: "BLITZ" },
  "Tampa 2": { jp: "タンパ2", type: "ZONE" },
  "Goal Line Bear": { jp: "ゴールライン・ベア", type: "HEAVY" },
};

const h = (id: string, label: string, detail: string): Hypothesis => ({
  id,
  label,
  detail,
});

const offenseStages: Stage[] = [
  {
    id: 1, mode: "offense", title: "数で勝て", tag: "BOX COUNT", difficulty: 1,
    opponent: "Iron Ridge", objective: "4プレーで24yd以上獲得", target: 24,
    situation: "1st & 10｜自陣35yd", formations: ["Singleback", "Shotgun Doubles"],
    calls: ["Inside Zone", "Quick Slant", "Four Verticals"], bestCall: "Quick Slant", neutralCall: "Four Verticals",
    hypotheses: [h("light", "Boxが軽い時だけラン", "6人以下ならランを警戒していない"), h("heavy", "常に8人Box", "状況を問わずランを止めに来る"), h("shell", "2-highを崩さない", "ランに人数を追加しない")],
    correctHypothesis: "heavy", hiddenRules: ["11 PersonnelでもSafetyをBoxへ降ろし、常に8人でランを止める"],
    cues: ["Box内に8人", "深いSafetyは1人"], observations: ["SSがスクリメージ付近まで前進した", "LB3人が内側のRun Fitを優先している", "CBは外側を空け気味に構えている", "プレーアクションにもSSが一歩前へ反応した"],
  },
  {
    id: 2, mode: "offense", title: "空の形を読む", tag: "SAFETY SHELL", difficulty: 1,
    opponent: "Twin Harbor", objective: "4プレーで24yd以上獲得", target: 24,
    situation: "2nd & 7｜50yd", formations: ["Shotgun Doubles", "Trips Right"],
    calls: ["Four Verticals", "Inside Zone", "Quick Slant"], bestCall: "Inside Zone", neutralCall: "Quick Slant",
    hypotheses: [h("two", "2-highを維持", "Safety2人が深く、軽いBoxになる"), h("one", "必ず1-high", "Safety1人を中央に残す"), h("zero", "Safety Blitz中心", "深いSafetyを置かない")],
    correctHypothesis: "two", hiddenRules: ["パスを警戒して2-high Shellを維持し、Boxが軽くなる"],
    cues: ["Safetyが2人とも深い", "Box内は6人"], observations: ["両SafetyがHashの外側に残った", "Nickel DBはSlotの内側を守っている", "Run ActionにもSafetyは深さを保った", "中央のHook Zoneに空間が生まれた"],
  },
  {
    id: 3, mode: "offense", title: "ついて来る影", tag: "MOTION READ", difficulty: 1,
    opponent: "Metro Wolves", objective: "4プレーで24yd以上獲得", target: 24,
    situation: "1st & 10｜敵陣42yd", formations: ["Shotgun Doubles", "Trips Right", "Bunch Right"],
    calls: ["Mesh", "Inside Zone", "Four Verticals"], bestCall: "Mesh", neutralCall: "Inside Zone",
    hypotheses: [h("man", "Motion追従はMan", "CBが担当WRについて横断する"), h("zone", "全員で横にSlide", "担当ではなくZone全体が動く"), h("blitz", "MotionでBlitz解除", "LBがCoverageへ戻る")],
    correctHypothesis: "man", hiddenRules: ["MotionしたReceiverをCBが追従し、Cover 1 Manを維持する"],
    cues: ["CBがWRについて移動", "中央に1-high Safety"], observations: ["CBがJet Motionをフィールド反対側まで追った", "LBはRBをManで確認している", "Rub Routeを避けるためDB同士が声を掛けた", "Safetyは中央から動かなかった"],
  },
  {
    id: 4, mode: "offense", title: "前のめりなLB", tag: "BLITZ TELL", difficulty: 1,
    opponent: "Desert Foxes", objective: "4プレーで24yd以上獲得", target: 24,
    situation: "3rd & 6｜敵陣38yd", formations: ["Shotgun Doubles", "Empty"],
    calls: ["Screen Pass", "Four Verticals", "Inside Zone"], bestCall: "Screen Pass", neutralCall: "Inside Zone",
    hypotheses: [h("double", "A-GapにDouble Blitz", "両ILBがCenterの左右へ寄る"), h("drop", "LBは全員Drop", "Blitzを見せてZoneへ下がる"), h("edge", "EdgeだけPressure", "外側からQBを追い込む")],
    correctHypothesis: "double", hiddenRules: ["3rd & Mediumでは両ILBをA-Gapへ寄せてPressureを送る"],
    cues: ["ILBがA-Gapに接近", "中央が混雑"], observations: ["両ILBのつま先が前を向いている", "DLが外側へ少しWideに並んだ", "RBに視線を送る守備者がいない", "Snap Countを変えてもILBは戻らなかった"],
  },
  {
    id: 5, mode: "offense", title: "人数で変わる顔", tag: "PERSONNEL", difficulty: 2,
    opponent: "North Stars", objective: "4プレーで26yd以上獲得", target: 26,
    situation: "1st & 10｜自陣48yd", formations: ["Singleback", "Trips Right", "Empty"],
    calls: ["Inside Zone", "Quick Slant", "Four Verticals"], bestCall: "Inside Zone", neutralCall: "Quick Slant",
    hypotheses: [h("nickel", "3WR以上でNickel", "LBをDBに交代してPassへ対応"), h("base", "常にBase Defense", "Personnelを変えない"), h("dime", "2WRでもDime", "極端にDBを増やす")],
    correctHypothesis: "nickel", hiddenRules: ["3WR以上にはNickel Personnelで対応し、Boxが軽くなる"],
    cues: ["3WRを見てNickel投入", "LBは2人"], observations: ["3人目のWRにNickel CBがMatchした", "DLは4人のまま変化しない", "Box内の体格が軽くなった", "EmptyではDBがさらに横へ広がった"],
  },
  {
    id: 6, mode: "offense", title: "縮むフィールド", tag: "RED ZONE", difficulty: 2,
    opponent: "Crimson Bay", objective: "4プレー以内にTD相当の20yd獲得", target: 20,
    situation: "1st & 10｜敵陣20yd", formations: ["Trips Right", "Bunch Right", "Singleback"],
    calls: ["Quick Slant", "Four Verticals", "Inside Zone"], bestCall: "Quick Slant", neutralCall: "Inside Zone",
    hypotheses: [h("zone", "Red ZoneはZone中心", "目線をQBへ向けて窓を狭める"), h("man", "Red ZoneはAll Man", "Goal Lineまで密着する"), h("blitz", "毎回Zero Blitz", "短時間で投げさせる")],
    correctHypothesis: "zone", hiddenRules: ["Red ZoneではCover 2系Zoneを中心にし、外側と奥を消す"],
    cues: ["CBの目線はQB", "SafetyがGoal Lineを分担"], observations: ["CBがReceiverではなくQBを見ている", "Hook Defenderが内側のPassing Laneを塞いだ", "Corner RouteにSafetyが重なった", "Slantの短い窓だけが一瞬開いた"],
  },
  {
    id: 7, mode: "offense", title: "3rd & Shortの罠", tag: "SITUATION", difficulty: 2,
    opponent: "Capital Guards", objective: "4プレーで3回以上1st Down相当", target: 24,
    situation: "3rd & 2｜自陣44yd", formations: ["Singleback", "Shotgun Doubles", "Bunch Right"],
    calls: ["Play Action Boot", "Inside Zone", "HB Draw"], bestCall: "Play Action Boot", neutralCall: "HB Draw",
    hypotheses: [h("runblitz", "ShortでRun Blitz", "内側Gapを先に埋める"), h("sticks", "ZoneでSticksを守る", "1st Down Lineに並ぶ"), h("soft", "Deep Passを優先", "短い獲得を許す")],
    correctHypothesis: "runblitz", hiddenRules: ["3rd & ShortではSafetyを降ろし、内側Run Blitzを多用する"],
    cues: ["9人がLOS付近", "Edge裏に空間"], observations: ["SafetyまでRun Fitへ参加する姿勢を見せた", "Edge Defenderが内側へ角度を付けた", "Flatを担当する守備者が遅れている", "Bootleg方向にはContainが残っていない"],
  },
  {
    id: 8, mode: "offense", title: "見せかけの空", tag: "DISGUISE", difficulty: 3,
    opponent: "Silver Owls", objective: "4プレーで28yd以上獲得", target: 28,
    situation: "2nd & 8｜敵陣45yd", formations: ["Shotgun Doubles", "Trips Right", "Empty"],
    calls: ["Mesh", "Four Verticals", "Inside Zone"], bestCall: "Mesh", neutralCall: "Inside Zone",
    hypotheses: [h("rotate", "2-highからCover 1へ回転", "Snap直前にSafetyが中央へ移る"), h("quarters", "2-highのままQuarters", "4人でDeepを分割する"), h("tampa", "MLBがDeep Middleへ", "中央だけ3人目が下がる")],
    correctHypothesis: "rotate", hiddenRules: ["2-highを見せ、Motion後にSafetyを回転させCover 1へ変化する", "CBは最終的にMan Assignmentを持つ"],
    cues: ["最初は2-high", "Snap直前にSafety Rotation"], observations: ["Motion後、弱サイドSafetyがHash中央へ動いた", "もう一方のSafetyはBoxへ降りた", "CBの目線がReceiverへ切り替わった", "Snap時には実質1-high Manになっていた"],
  },
  {
    id: 9, mode: "offense", title: "学習する守備", tag: "ADAPTATION", difficulty: 3,
    opponent: "Lake City", objective: "4プレーで26yd以上獲得", target: 26,
    situation: "1st & 10｜自陣40yd", formations: ["Singleback", "Trips Right", "Bunch Right"],
    calls: ["Play Action Boot", "Inside Zone", "Quick Slant"], bestCall: "Play Action Boot", neutralCall: "Quick Slant",
    hypotheses: [h("repeat", "同じRunを2回で適応", "2回目以降Boxを1人増やす"), h("static", "配置は常に固定", "直前のプレーを参照しない"), h("pass", "Pass後だけBlitz", "失敗Passに反応する")],
    correctHypothesis: "repeat", hiddenRules: ["同じRun Conceptを続けるとSafetyをBoxへ加える", "Run適応後はPlay Action裏が空く"],
    cues: ["前プレーを参照", "2回目にSafetyが前進"], observations: ["同じFormationを見てSSが一歩早く前へ出た", "LBが直前と同じGapへ強く反応した", "Bootleg側のFlatが空いた", "守備の適応が逆にPlay Actionの手掛かりになった"],
  },
  {
    id: 10, mode: "offense", title: "DCを読み切れ", tag: "FINAL DRIVE", difficulty: 3,
    opponent: "Black Crown", objective: "4プレーで30yd以上獲得", target: 30,
    situation: "残り1:48｜敵陣40yd", formations: ["Shotgun Doubles", "Trips Right", "Bunch Right", "Empty"],
    calls: ["Mesh", "Screen Pass", "Four Verticals"], bestCall: "Screen Pass", neutralCall: "Mesh",
    hypotheses: [h("combo", "Motion Man＋3rd Blitz＋反復対応", "複数の状況ルールを切り替える"), h("zoneonly", "常時Cover 3", "状況に関係なく同じZone"), h("random", "明確なルールなし", "プレーごとにランダム")],
    correctHypothesis: "combo", hiddenRules: ["MotionにはManで追従する", "3rd DownではA-Gap Blitzを送る", "同じConceptには次のPlayで対応する"],
    cues: ["複数の反応が重なる", "状況ごとに優先Ruleが変化"], observations: ["MotionにはCBが追従した", "3rd Downで両ILBが前進した", "直前と同じRouteへのLeverageが変わった", "Blitz裏のScreen Laneが大きく空いた"],
  },
];

const defenseStages: Stage[] = [
  {
    id: 1, mode: "defense", title: "重さを見抜け", tag: "PERSONNEL", difficulty: 1,
    opponent: "Coastal Hawks", objective: "4プレーの失点を16yd以下", target: 16,
    situation: "1st & 10｜敵陣30yd", formations: ["12 Personnel / Singleback", "11 Personnel / Shotgun"],
    calls: ["Run Blitz A-Gap", "Cover 4 Quarters", "Nickel Blitz"], bestCall: "Run Blitz A-Gap", neutralCall: "Cover 4 Quarters",
    hypotheses: [h("heavy", "12 PersonnelはRun", "TE2人ならInside Runを選ぶ"), h("shot", "Shotgunは必ずRun", "Backの位置に関係なく走る"), h("deep", "1st DownはDeep Pass", "初手で縦を狙う")],
    correctHypothesis: "heavy", hiddenRules: ["12 PersonnelではInside Runを優先する"],
    cues: ["TEが2人", "RBは7ydの深さ"], observations: ["OLの体重が前へ掛かっている", "TEがDLの内側を見ている", "RBの目線はA-Gapへ向いた", "Play Actionの構えが浅い"],
  },
  {
    id: 2, mode: "defense", title: "強い側はどっちだ", tag: "FORMATION", difficulty: 1,
    opponent: "Red Mustangs", objective: "4プレーの失点を16yd以下", target: 16,
    situation: "2nd & 6｜50yd", formations: ["Trips Right", "Bunch Left", "Doubles"],
    calls: ["Cover 3 Buzz", "Cover 1 Robber", "Nickel Blitz"], bestCall: "Cover 3 Buzz", neutralCall: "Cover 1 Robber",
    hypotheses: [h("strong", "Trips側へOutside Zone", "人数の多い側へ走る"), h("weak", "常にWeak Side Run", "人数の少ない側を狙う"), h("middle", "Formationと無関係", "中央だけを走る")],
    correctHypothesis: "strong", hiddenRules: ["Trips側をFormation StrengthとしてOutside Zoneを走る"],
    cues: ["3 Receiver Side", "RBの立ち位置は逆"], observations: ["RTが外側へ角度を付けている", "Slot WRがSafetyをBlockする姿勢", "RBはTrips側へ肩を向けた", "CutbackよりEdgeを優先している"],
  },
  {
    id: 3, mode: "defense", title: "Motionの裏側", tag: "MOTION", difficulty: 1,
    opponent: "Orlando Comets", objective: "4プレーの失点を16yd以下", target: 16,
    situation: "1st & 10｜自陣38yd", formations: ["Jet Motion / Shotgun", "Orbit Motion / Trips"],
    calls: ["Cover 3 Buzz", "Run Blitz A-Gap", "Cover 2 Zone"], bestCall: "Cover 3 Buzz", neutralCall: "Cover 2 Zone",
    hypotheses: [h("away", "Jetと逆へRun", "守備を広げて逆側へ走る"), h("follow", "Jet本人へHand Off", "Motion Sideへそのまま渡す"), h("pass", "Motion時は必ずPass", "Run Fakeだけに使う")],
    correctHypothesis: "away", hiddenRules: ["Jet Motionで守備を横へ動かし、逆方向へInside Zoneを走る"],
    cues: ["Jet Motion", "RBの足は逆方向"], observations: ["QBの腰がMotionと逆へ開いた", "Backside GuardがPullする準備をした", "Motion WRはSnap後も外へ走り抜けた", "Cutback Laneを意図的に作っている"],
  },
  {
    id: 4, mode: "defense", title: "距離が教える答え", tag: "DOWN & DISTANCE", difficulty: 1,
    opponent: "Blue Forge", objective: "4プレーの失点を14yd以下", target: 14,
    situation: "3rd & 7｜自陣45yd", formations: ["Shotgun Doubles", "Trips Left"],
    calls: ["Cover 1 Robber", "Run Blitz A-Gap", "Cover 4 Quarters"], bestCall: "Cover 1 Robber", neutralCall: "Cover 4 Quarters",
    hypotheses: [h("mesh", "3rd & MediumはMesh", "交差RouteでManを剥がす"), h("draw", "必ずDraw", "Pass Rushを利用する"), h("go", "毎回Go Route", "1st Down以上を一発で狙う")],
    correctHypothesis: "mesh", hiddenRules: ["3rd & 4〜7ではMesh Conceptを第一候補にする"],
    cues: ["WR間の距離が狭い", "Slotが内側Leverage"], observations: ["2人のReceiverが浅い交差を準備している", "RBはPass Protectionを確認した", "QBの視線は中央へ向いた", "深いRouteはClear Outとして使われた"],
  },
  {
    id: 5, mode: "defense", title: "孤立したエース", tag: "MATCHUP", difficulty: 2,
    opponent: "Golden State", objective: "4プレーの失点を14yd以下", target: 14,
    situation: "2nd & 8｜自陣32yd", formations: ["Trips Right / X Iso", "Bunch Right / X Iso"],
    calls: ["Cover 1 Robber", "Cover 3 Buzz", "Nickel Blitz"], bestCall: "Cover 1 Robber", neutralCall: "Cover 3 Buzz",
    hypotheses: [h("x", "Tripsでは孤立Xを狙う", "1対1のエースへ投げる"), h("three", "必ずTrips側へ投げる", "Receiver数を優先する"), h("rb", "RB Checkdown中心", "外のMatchupを使わない")],
    correctHypothesis: "x", hiddenRules: ["Trips FormationではBacksideの孤立X Receiverを第一Readにする"],
    cues: ["X Receiverが1対1", "QBがSnap前に左を確認"], observations: ["QBが孤立CBのLeverageを二度確認した", "Trips側はCoverageを引き付けている", "Xが外側Releaseの姿勢を取った", "SafetyをX側へ寄せるとQBがProtectionを変更した"],
  },
  {
    id: 6, mode: "defense", title: "Pressureの代償", tag: "BLITZ COUNTER", difficulty: 2,
    opponent: "Prairie Storm", objective: "4プレーの失点を12yd以下", target: 12,
    situation: "2nd & 9｜自陣40yd", formations: ["Shotgun / RB Offset", "Empty Check"],
    calls: ["Cover 2 Zone", "Nickel Blitz", "Cover 1 Robber"], bestCall: "Cover 2 Zone", neutralCall: "Cover 1 Robber",
    hypotheses: [h("screen", "Blitzを見てScreenへ変更", "Pressureの裏へボールを逃がす"), h("max", "BlitzにはMax Protect", "人数を残してDeepを狙う"), h("keep", "Callを変更しない", "守備配置を読まない")],
    correctHypothesis: "screen", hiddenRules: ["Blitz Lookを確認するとRB ScreenへAudibleする"],
    cues: ["RBが少しWide", "OLがRushを招き入れる"], observations: ["QBがNickelの位置を指差した", "RBがProtectionから早く離れた", "OLはDLを意図的に前へ通した", "Pressureの背後にBlockerが揃った"],
  },
  {
    id: 7, mode: "defense", title: "狭い場所の定番", tag: "RED ZONE", difficulty: 2,
    opponent: "Emerald Kings", objective: "4プレーの失点を10yd以下", target: 10,
    situation: "Goal to Go｜自陣9yd", formations: ["Bunch Right", "Trips Tight", "Heavy Wing"],
    calls: ["Cover 1 Robber", "Goal Line Bear", "Cover 4 Quarters"], bestCall: "Cover 1 Robber", neutralCall: "Goal Line Bear",
    hypotheses: [h("rub", "BunchからRub Route", "密集を使ってManを剥がす"), h("fade", "毎回Fade", "外の高さ勝負だけを使う"), h("qb", "QB Sneak固定", "中央Runのみ")],
    correctHypothesis: "rub", hiddenRules: ["Red ZoneのBunchからPick/Rubを使いFlatを空ける"],
    cues: ["Receiver同士が密集", "内側WRは浅い角度"], observations: ["2人のRouteが意図的に交差した", "外ReceiverがDBの進路を塞いだ", "Flatへ遅れてReceiverが抜けた", "QBは短いTimingで投げる構え"],
  },
  {
    id: 8, mode: "defense", title: "次の一手", tag: "SEQUENCE", difficulty: 3,
    opponent: "Pacific Gold", objective: "4プレーの失点を12yd以下", target: 12,
    situation: "1st & 10｜自陣35yd", formations: ["Singleback", "Shotgun Play Action"],
    calls: ["Cover 3 Buzz", "Run Blitz A-Gap", "Cover 2 Zone"], bestCall: "Cover 3 Buzz", neutralCall: "Cover 2 Zone",
    hypotheses: [h("pa", "Run成功後はPlay Action", "LBの反応を利用して奥を狙う"), h("repeat", "成功Playを必ず反復", "同じRunを続ける"), h("random", "前Playと無関係", "Sequenceを持たない")],
    correctHypothesis: "pa", hiddenRules: ["5yd以上のRun成功後、同じFormationからPlay Actionを選ぶ", "狙いはTEのSeam"],
    cues: ["同じFormation", "OLはRunを演じる"], observations: ["QBがRBへ長めにBallを見せた", "TEはBlock後にSeamへ抜けた", "GuardはDownfieldへ出すぎていない", "前PlayのRun Fitを利用した設計"],
  },
  {
    id: 9, mode: "defense", title: "見せて誘え", tag: "DISGUISE", difficulty: 3,
    opponent: "Liberty Bells", objective: "4プレーの失点を10yd以下", target: 10,
    situation: "3rd & 6｜自陣28yd", formations: ["Trips Right", "Empty"],
    calls: ["Tampa 2", "Nickel Blitz", "Cover 1 Robber"], bestCall: "Tampa 2", neutralCall: "Cover 1 Robber",
    hypotheses: [h("middle", "1-highならSeamへ投げる", "中央Safetyの外側を狙う"), h("flat", "2-highならFlat固定", "短い外側だけを狙う"), h("run", "Shellを見ずQB Run", "Coverageと無関係")],
    correctHypothesis: "middle", hiddenRules: ["1-high Lookに対してInside SeamへAlertを出す", "Post-snap Rotationへの対応が遅い"],
    cues: ["QBはSafetyを読む", "Snap後の回転が有効"], observations: ["QBが中央Safetyの位置だけを確認した", "Slot WRにSeamの合図を送った", "Snap後のTampa 2 Rotationを読めなかった", "Middle Runnerが投球窓へ入った"],
  },
  {
    id: 10, mode: "defense", title: "OCを封じ込めろ", tag: "FINAL STAND", difficulty: 3,
    opponent: "Empire Eleven", objective: "4プレーの失点を8yd以下", target: 8,
    situation: "残り0:54｜自陣18yd", formations: ["Trips / X Iso", "Jet Motion", "Bunch Red Zone"],
    calls: ["Cover 1 Robber", "Cover 3 Buzz", "Nickel Blitz"], bestCall: "Cover 1 Robber", neutralCall: "Cover 3 Buzz",
    hypotheses: [h("combo", "X優先＋Motion逆Run＋成功後PA", "状況とSequenceでCallを変える"), h("vertical", "常にVertical", "Formationを問わず縦だけ"), h("random", "明確なRuleなし", "傾向を持たない")],
    correctHypothesis: "combo", hiddenRules: ["Tripsでは孤立Xを狙う", "Jet Motionと逆へRunする", "Run成功後はPlay Actionを使う"],
    cues: ["3つのRuleが重なる", "前Playも証拠になる"], observations: ["Trips時にQBは孤立Xを確認した", "Jetと逆へOLがZone Stepした", "Run成功後も同じFormationを維持した", "TEがBlockからSeamへ抜ける準備をした"],
  },
];

const offenseBase: Player[] = [
  { id: "o-qb", label: "QB", side: "offense", x: 50, y: 74, role: "Quarterback", description: "守備を読み、ボールを配る司令塔" },
  { id: "o-rb", label: "RB", side: "offense", x: 50, y: 88, role: "Running Back", description: "ランとパス保護、短いパスを担当" },
  { id: "o-lt", label: "LT", side: "offense", x: 34, y: 61, role: "Left Tackle", description: "QBの背後を守る外側のライン" },
  { id: "o-lg", label: "LG", side: "offense", x: 42, y: 61, role: "Left Guard", description: "内側のランとパス保護を担当" },
  { id: "o-c", label: "C", side: "offense", x: 50, y: 61, role: "Center", description: "スナップと中央のブロックを担当" },
  { id: "o-rg", label: "RG", side: "offense", x: 58, y: 61, role: "Right Guard", description: "内側のランとパス保護を担当" },
  { id: "o-rt", label: "RT", side: "offense", x: 66, y: 61, role: "Right Tackle", description: "右EdgeのRushを止めるライン" },
  { id: "o-x", label: "X", side: "offense", x: 10, y: 56, role: "X Receiver", description: "Formationから離れて1対1を作るWR" },
  { id: "o-z", label: "Z", side: "offense", x: 90, y: 56, role: "Z Receiver", description: "Motionにも使われる外側のWR" },
  { id: "o-s", label: "SLOT", side: "offense", x: 78, y: 64, role: "Slot Receiver", description: "中央のRouteとMotionを担当" },
  { id: "o-te", label: "TE", side: "offense", x: 72, y: 60, role: "Tight End", description: "BlockとPassの両方を担う選手" },
];

const defenseBase: Player[] = [
  { id: "d-de1", label: "DE", side: "defense", x: 32, y: 48, role: "Defensive End", description: "外側からRunとQBを追うDL" },
  { id: "d-dt1", label: "DT", side: "defense", x: 43, y: 48, role: "Defensive Tackle", description: "内側のGapを守るDL" },
  { id: "d-dt2", label: "NT", side: "defense", x: 55, y: 48, role: "Nose Tackle", description: "Center前で中央を支配するDL" },
  { id: "d-de2", label: "DE", side: "defense", x: 67, y: 48, role: "Defensive End", description: "外側を封じてQBへPressureを掛ける" },
  { id: "d-lb1", label: "OLB", side: "defense", x: 34, y: 36, role: "Outside Linebacker", description: "Run、Blitz、短いZoneを担当" },
  { id: "d-lb2", label: "MLB", side: "defense", x: 50, y: 34, role: "Middle Linebacker", description: "守備の司令塔。中央を読む" },
  { id: "d-lb3", label: "OLB", side: "defense", x: 66, y: 36, role: "Outside Linebacker", description: "EdgeとFlat周辺を担当" },
  { id: "d-cb1", label: "CB", side: "defense", x: 10, y: 46, role: "Cornerback", description: "外側ReceiverをCoverするDB" },
  { id: "d-cb2", label: "CB", side: "defense", x: 90, y: 46, role: "Cornerback", description: "外側ReceiverをCoverするDB" },
  { id: "d-fs", label: "FS", side: "defense", x: 42, y: 15, role: "Free Safety", description: "深いPassと中央を守る最後の砦" },
  { id: "d-ss", label: "SS", side: "defense", x: 62, y: 18, role: "Strong Safety", description: "PassとRunの両方へ参加するSafety" },
];

function formationPlayers(formation: string): Player[] {
  const players = [...offenseBase.map((p) => ({ ...p })), ...defenseBase.map((p) => ({ ...p }))];
  const move = (id: string, x: number, y: number) => {
    const player = players.find((p) => p.id === id);
    if (player) { player.x = x; player.y = y; }
  };
  if (/Trips/i.test(formation)) {
    move("o-z", 92, 56); move("o-s", 80, 62); move("o-te", 71, 60); move("d-cb2", 89, 45); move("d-ss", 69, 28);
  }
  if (/Bunch/i.test(formation)) {
    move("o-z", 82, 57); move("o-s", 76, 63); move("o-te", 70, 59); move("d-cb2", 84, 43); move("d-ss", 70, 31);
  }
  if (/Empty/i.test(formation)) {
    move("o-rb", 22, 62); move("o-s", 77, 60); move("d-lb2", 50, 38);
  }
  if (/Singleback|12 Personnel|Heavy/i.test(formation)) {
    move("o-rb", 50, 84); move("o-te", 70, 60); move("o-s", 29, 62);
  }
  return players;
}

const modeCopy = {
  offense: { jp: "オフェンス", en: "OFFENSE", action: "相手DCのルールを暴け", color: "amber" },
  defense: { jp: "ディフェンス", en: "DEFENSE", action: "相手OCの癖を封じろ", color: "blue" },
};

const CALL_HELP: Record<string, string> = {
  "Inside Zone": "OLが担当エリアを内側へ押し、RBが空いたGapを選んで走る基本のRun。",
  "Outside Zone": "OL全体が横へ動き、RBが外側またはCutbackを選ぶRun。",
  "Quick Slant": "WRが斜め内側へ入り、QBが素早く投げる短いPass。",
  Mesh: "2人のReceiverが浅く交差するPass。Man Coverageに相手同士をぶつけやすい。",
  "Four Verticals": "4人が縦へ走り、深い守備を同時に広げるLong Pass。",
  "Screen Pass": "Rushをあえて前へ通し、その背後でRBへ短く投げるBlitz対策。",
  "Play Action Boot": "Runを見せてからQBが外へ動き、守備の反応した裏へ投げる。",
  "HB Draw": "Passのように見せ、Rushが前へ出た後にRBへ渡すRun。",
  "Cover 1 Robber": "深いSafety1人＋Man Coverage。もう1人が中央の短いPassを狙う。",
  "Cover 2 Zone": "深いSafety2人が左右半分を担当するZone Coverage。",
  "Cover 3 Buzz": "深いエリアを3人で分け、Safety1人が短い中央へ降りるZone。",
  "Cover 4 Quarters": "深いエリアを4人で分け、Long Passを優先して防ぐZone。",
  "Nickel Blitz": "5人目のDBであるNickel CBをQBへ向かわせるPressure。",
  "Run Blitz A-Gap": "Center両脇のA-GapへLBを送り、内側Runを早く止める。",
  "Tampa 2": "Cover 2を基に、MLBが深い中央まで下がるZone Coverage。",
  "Goal Line Bear": "DLを多く並べ、短い距離の中央Runを最優先で止める守備。",
};

function explainFormation(name: string) {
  const parts: string[] = [];
  if (/11 Personnel/i.test(name)) parts.push("11 Personnel＝RB1人・TE1人・WR3人");
  if (/12 Personnel/i.test(name)) parts.push("12 Personnel＝RB1人・TE2人・WR2人");
  if (/Singleback/i.test(name)) parts.push("Singleback＝QBの後ろにRBが1人だけいる形");
  if (/Shotgun/i.test(name)) parts.push("Shotgun＝QBがCenterから約5yd離れて立つ形");
  if (/Doubles/i.test(name)) parts.push("Doubles＝Receiverが左2人・右2人の2×2配置");
  if (/Trips Right/i.test(name)) parts.push("Trips Right＝右側にReceiverが3人いる配置");
  else if (/Trips Left/i.test(name)) parts.push("Trips Left＝左側にReceiverが3人いる配置");
  else if (/Trips/i.test(name)) parts.push("Trips＝片側にReceiverが3人いる配置");
  if (/Bunch Right/i.test(name)) parts.push("Bunch Right＝右側でReceiver約3人が近くに固まる配置");
  else if (/Bunch Left/i.test(name)) parts.push("Bunch Left＝左側でReceiver約3人が近くに固まる配置");
  else if (/Bunch/i.test(name)) parts.push("Bunch＝Receiver約3人を近くに固めた配置");
  if (/Empty/i.test(name)) parts.push("Empty＝BackfieldにRBを置かず、5人をPass Routeへ出せる形");
  if (/Jet Motion/i.test(name)) parts.push("Jet Motion＝WRがSnap直前に高速で横切る動き");
  if (/Orbit Motion/i.test(name)) parts.push("Orbit Motion＝WRがQBの後方を大きく回る動き");
  if (/Heavy Wing/i.test(name)) parts.push("Heavy Wing＝TEなど大きな選手を片側へ集めたRun向け配置");
  return parts.length ? parts : ["選手の立ち位置と人数を表すFormation名です。左右の人数差に注目しましょう。"];
}

export function GameApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("offense");
  const [stage, setStage] = useState<Stage>(offenseStages[0]);
  const [phase, setPhase] = useState<Phase>("call");
  const [playIndex, setPlayIndex] = useState(0);
  const [yards, setYards] = useState(0);
  const [selectedFormation, setSelectedFormation] = useState(stage.formations[0]);
  const [selectedMotion, setSelectedMotion] = useState("No Motion");
  const [selectedCall, setSelectedCall] = useState(stage.calls[0]);
  const [selectedHypothesis, setSelectedHypothesis] = useState("");
  const [result, setResult] = useState<PlayResult | null>(null);
  const [evaluated, setEvaluated] = useState(false);
  const [stars, setStars] = useState<Record<string, number>>({});
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem("read-the-field-progress");
        if (stored) setStars(JSON.parse(stored));
      } catch { /* device storage is optional */ }
    }, 0);
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => undefined);
    return () => window.clearTimeout(hydrationTimer);
  }, []);

  const stageKey = `${stage.mode}-${stage.id}`;
  const players = useMemo(() => formationPlayers(selectedFormation), [selectedFormation]);
  const modeStages = mode === "offense" ? offenseStages : defenseStages;
  const callBook = mode === "offense" ? OFFENSE_CALLS : DEFENSE_CALLS;
  const objectiveMet = mode === "offense" ? yards >= stage.target : yards <= stage.target;
  const hypothesisCorrect = selectedHypothesis === stage.correctHypothesis;

  function saveStars(next: Record<string, number>) {
    setStars(next);
    try { localStorage.setItem("read-the-field-progress", JSON.stringify(next)); } catch { /* optional */ }
  }

  function startMode(nextMode: Mode) {
    setMode(nextMode);
    setScreen("stages");
  }

  function openStage(nextStage: Stage) {
    setStage(nextStage);
    setMode(nextStage.mode);
    setScreen("game");
    setPhase("call");
    setPlayIndex(0);
    setYards(0);
    setSelectedFormation(nextStage.formations[0]);
    setSelectedMotion("No Motion");
    setSelectedCall(nextStage.calls[0]);
    setSelectedHypothesis("");
    setResult(null);
    setEvaluated(false);
    setSelectedPlayer(null);
  }

  function snapBall() {
    const grade: 0 | 1 | 2 = selectedCall === stage.bestCall ? 2 : selectedCall === stage.neutralCall ? 1 : 0;
    const offenseYards = grade === 2 ? [8, 9, 7, 11] : grade === 1 ? [4, 5, 3, 6] : [-1, 1, 2, 0];
    const defenseAllowed = grade === 2 ? [1, 2, 0, 2] : grade === 1 ? [4, 5, 3, 5] : [8, 10, 7, 12];
    const playYards = mode === "offense" ? offenseYards[playIndex] : defenseAllowed[playIndex];
    const observation = stage.observations[playIndex % stage.observations.length];
    const headline = grade === 2 ? (mode === "offense" ? "読み勝ち！" : "コール的中！") : grade === 1 ? "互角のマッチアップ" : "相手に読まれた";
    const tactical = grade === 2
      ? `${selectedCall}は、今見えている反応に対して戦術的に有利。`
      : grade === 1
        ? `${selectedCall}で大きな弱点は作らなかったが、決定的な優位もない。`
        : `${selectedCall}は相手の今回の狙いと噛み合っていない。次は配置の理由を考えよう。`;
    const execution = mode === "offense"
      ? `${playYards >= 0 ? playYards : Math.abs(playYards)}yd ${playYards < 0 ? "Loss" : "Gain"}。戦術評価に小さな実行のブレを加えた結果。`
      : `${playYards}ydを許した。守備コールの相性と選手の実行を分けて評価しよう。`;
    setYards((current) => current + playYards);
    setResult({ yards: playYards, grade, headline, observation, tactical, execution });
    setPhase("result");
  }

  function advancePlay() {
    if (playIndex >= 3) {
      setPhase("finished");
      return;
    }
    setPlayIndex((current) => current + 1);
    setPhase("call");
    setResult(null);
    setSelectedMotion(playIndex % 2 === 0 ? "Jet Motion" : "No Motion");
  }

  function evaluateDrive() {
    setEvaluated(true);
    if (hypothesisCorrect && objectiveMet) {
      const earned = yards === stage.target ? 2 : 3;
      saveStars({ ...stars, [stageKey]: Math.max(stars[stageKey] ?? 0, earned) });
    }
  }

  if (screen === "home") {
    const totalStars = Object.values(stars).reduce((sum, value) => sum + value, 0);
    return (
      <main className="app-shell home-screen">
        <header className="brand-lockup">
          <div className="brand-kicker">PRE-SNAP DEDUCTION GAME</div>
          <h1><span>READ</span> THE FIELD</h1>
          <p>見えているのは配置。<br />見抜くべきは、その裏にあるルール。</p>
        </header>

        <section className="coach-board" aria-label="ゲームの概要">
          <div className="play-sketch" aria-hidden="true">
            <i className="sketch-dot a" /><i className="sketch-dot b" /><i className="sketch-dot c" />
            <i className="sketch-line one" /><i className="sketch-line two" /><i className="sketch-line three" />
          </div>
          <div>
            <span className="eyebrow">COACH&apos;S NOTE</span>
            <strong>観察 → 仮説 → コール</strong>
            <p>22人の動きから相手の傾向を読み、4プレーで攻略しよう。</p>
          </div>
        </section>

        <div className="mode-grid">
          <button className="mode-card rookie" onClick={() => setScreen("academy")}>
            <span className="mode-number">00</span>
            <span className="mode-copy"><small>AMERICAN FOOTBALL 101</small><strong>超初心者キャンプ</strong><em>知識ゼロから8レッスン</em></span>
            <span className="arrow">→</span>
          </button>
          {(["offense", "defense"] as Mode[]).map((item) => (
            <button key={item} className={`mode-card ${item}`} onClick={() => startMode(item)}>
              <span className="mode-number">{item === "offense" ? "01" : "02"}</span>
              <span className="mode-copy">
                <small>{modeCopy[item].en} MODE</small>
                <strong>{modeCopy[item].jp}</strong>
                <em>{modeCopy[item].action}</em>
              </span>
              <span className="arrow">→</span>
            </button>
          ))}
        </div>

        <section className="home-stats">
          <div><strong>20</strong><span>STAGES</span></div>
          <div><strong>48</strong><span>RULE PATTERNS</span></div>
          <div><strong>{totalStars}</strong><span>STARS</span></div>
        </section>

        <button className="text-button" onClick={() => setShowGuide(true)}>用語集を開く</button>
        {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
      </main>
    );
  }

  if (screen === "academy") {
    return <><BeginnerAcademy onBack={() => setScreen("home")} onGlossary={() => setShowGuide(true)} />{showGuide && <GuideModal onClose={() => setShowGuide(false)} />}</>;
  }

  if (screen === "stages") {
    return (
      <main className="app-shell stage-screen">
        <header className="screen-header">
          <button className="icon-button" onClick={() => setScreen("home")} aria-label="ホームに戻る">←</button>
          <div><small>{modeCopy[mode].en} CAMPAIGN</small><h2>{modeCopy[mode].jp}編</h2></div>
          <span className="progress-pill">{modeStages.filter((s) => stars[`${mode}-${s.id}`]).length}/10</span>
        </header>
        <p className="screen-intro">{mode === "offense" ? "守備の配置変化を読み、最適なプレーを選べ。" : "攻撃の癖を読み、先回りしてコールせよ。"}</p>
        <div className="stage-list">
          {modeStages.map((item) => {
            const itemStars = stars[`${mode}-${item.id}`] ?? 0;
            return (
              <button key={item.id} className={`stage-card difficulty-${item.difficulty}`} onClick={() => openStage(item)}>
                <span className="stage-index">{String(item.id).padStart(2, "0")}</span>
                <span className="stage-main"><small>{item.tag}</small><strong>{item.title}</strong><em>vs {item.opponent}</em></span>
                <span className="stage-stars" aria-label={`${itemStars} stars`}>{[1, 2, 3].map((n) => <i key={n} className={n <= itemStars ? "filled" : ""}>★</i>)}</span>
              </button>
            );
          })}
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell game-screen">
      <header className="game-header">
        <button className="icon-button" onClick={() => setScreen("stages")} aria-label="ステージ一覧へ戻る">←</button>
        <div><small>STAGE {String(stage.id).padStart(2, "0")} · {stage.tag}</small><h2>{stage.title}</h2></div>
        <button className="icon-button" onClick={() => setShowGuide(true)} aria-label="ガイドを開く">?</button>
      </header>

      <section className="score-strip">
        <div><small>SITUATION</small><strong>{stage.situation}</strong></div>
        <div><small>{mode === "offense" ? "GAIN" : "ALLOWED"}</small><strong>{yards}<em>YD</em></strong></div>
        <div><small>PLAY</small><strong>{playIndex + 1}<em>/4</em></strong></div>
      </section>

      <section className="field-wrap" aria-label="アメリカンフットボールフィールド">
        <div className="field-endzone top">DEFENSE</div>
        <div className="field-lines" aria-hidden="true">{[10, 20, 30, 40, 50, 60, 70, 80, 90].map((line) => <i key={line} style={{ top: `${line}%` }} />)}</div>
        <div className="line-of-scrimmage"><span>LOS</span></div>
        <div className="cue-chip">{stage.cues[playIndex % stage.cues.length]}</div>
        {players.map((player) => (
          <button
            key={player.id}
            className={`player-token ${player.side} ${selectedMotion !== "No Motion" && player.id === "o-s" ? "in-motion" : ""}`}
            style={{ left: `${player.x}%`, top: `${player.y}%` }}
            onClick={() => setSelectedPlayer(player)}
            aria-label={`${player.label} ${player.role}`}
          >
            <span className="helmet" /><span className="jersey" /><b>{player.label}</b>
          </button>
        ))}
        <div className="field-endzone bottom">OFFENSE</div>
      </section>

      {selectedPlayer && (
        <div className="player-popover" role="dialog" aria-label="ポジション説明">
          <button onClick={() => setSelectedPlayer(null)} aria-label="閉じる">×</button>
          <span>{selectedPlayer.label}</span><strong>{selectedPlayer.role}</strong><p>{selectedPlayer.description}</p>
        </div>
      )}

      {phase === "call" && (
        <section className="command-panel">
          <div className="panel-heading"><span>01</span><div><small>{mode === "offense" ? "SET THE LOOK" : "READ THE LOOK"}</small><strong>{mode === "offense" ? "フォーメーション" : "相手のセット"}</strong></div></div>
          <div className="scroll-choices">
            {stage.formations.map((formation) => (
              <button key={formation} className={selectedFormation === formation ? "selected" : ""} onClick={() => setSelectedFormation(formation)}>{formation}</button>
            ))}
          </div>
          <div className="beginner-tip">
            <small>BEGINNER TIP｜この名前の意味</small>
            <strong>{selectedFormation}</strong>
            {explainFormation(selectedFormation).map((line) => <p key={line}>{line}</p>)}
          </div>
          {mode === "offense" && (
            <div className="motion-row">
              <span>MOTION</span>
              {["No Motion", "Jet Motion", "Orbit Motion"].map((motion) => <button key={motion} className={selectedMotion === motion ? "selected" : ""} onClick={() => setSelectedMotion(motion)}>{motion}</button>)}
            </div>
          )}

          <div className="panel-heading call-heading"><span>02</span><div><small>MAKE THE CALL</small><strong>{mode === "offense" ? "プレーを選ぶ" : "守備コールを選ぶ"}</strong></div></div>
          <div className="call-grid">
            {stage.calls.map((call) => (
              <button key={call} className={selectedCall === call ? "selected" : ""} onClick={() => setSelectedCall(call)}>
                <small>{callBook[call]?.type}</small><strong>{call}</strong><em>{callBook[call]?.jp}</em>
              </button>
            ))}
          </div>
          <div className="beginner-tip call-tip"><small>BEGINNER TIP｜このプレーは？</small><strong>{selectedCall}</strong><p>{CALL_HELP[selectedCall]}</p></div>
          <button className="primary-button" onClick={snapBall}>SNAP THE BALL <span>→</span></button>
        </section>
      )}

      {phase === "result" && result && (
        <section className={`result-panel grade-${result.grade}`}>
          <div className="result-hero"><span>{result.grade === 2 ? "✓" : result.grade === 1 ? "≈" : "!"}</span><div><small>PLAY RESULT</small><h3>{result.headline}</h3></div><strong>{result.yards >= 0 ? "+" : ""}{result.yards}<em>YD</em></strong></div>
          <div className="explanation-list">
            <article><span>観察</span><p>{result.observation}</p></article>
            <article><span>戦術</span><p>{result.tactical}</p></article>
            <article><span>実行</span><p>{result.execution}</p></article>
          </div>
          <button className="primary-button" onClick={advancePlay}>{playIndex >= 3 ? "推理をまとめる" : "次のプレーへ"} <span>→</span></button>
        </section>
      )}

      <section className="deduction-panel">
        <div className="panel-heading"><span>?</span><div><small>YOUR HYPOTHESIS</small><strong>相手の隠しルール</strong></div></div>
        <p>証拠に合う仮説を1つ選択。シリーズ終了時に確定します。</p>
        <div className="hypothesis-list">
          {stage.hypotheses.map((item) => (
            <button key={item.id} className={selectedHypothesis === item.id ? "selected" : ""} onClick={() => !evaluated && setSelectedHypothesis(item.id)}>
              <i>{selectedHypothesis === item.id ? "✓" : ""}</i><span><strong>{item.label}</strong><em>{item.detail}</em></span>
            </button>
          ))}
        </div>
      </section>

      {phase === "finished" && (
        <section className={`drive-finish ${!evaluated ? "selecting" : ""}`}>
          {!evaluated ? (
            <>
              <span className="finish-kicker">DRIVE COMPLETE</span>
              <h3>読みを確定しよう</h3>
              <p>目標：{stage.objective}<br />現在：{yards}yd</p>
              <div className="finish-hypothesis-list" aria-label="最終仮説を選択">
                <small>FINAL HYPOTHESIS｜相手の隠しルールは？</small>
                {stage.hypotheses.map((item) => (
                  <button key={item.id} className={selectedHypothesis === item.id ? "selected" : ""} onClick={() => setSelectedHypothesis(item.id)}>
                    <i>{selectedHypothesis === item.id ? "✓" : ""}</i>
                    <span><strong>{item.label}</strong><em>{item.detail}</em></span>
                  </button>
                ))}
              </div>
              {!selectedHypothesis && <p className="finish-help">仮説を1つ選ぶと確定できます。</p>}
              <button className="primary-button" disabled={!selectedHypothesis} onClick={evaluateDrive}>仮説を確定する</button>
            </>
          ) : hypothesisCorrect && objectiveMet ? (
            <>
              <span className="finish-mark success">★</span><h3>STAGE CLEAR</h3><p>試合目標と推理、どちらも成功しました。</p>
              <div className="rule-reveal"><small>HIDDEN RULE</small>{stage.hiddenRules.map((rule) => <strong key={rule}>{rule}</strong>)}</div>
              <button className="primary-button" onClick={() => setScreen("stages")}>ステージ一覧へ</button>
            </>
          ) : (
            <>
              <span className="finish-mark miss">×</span><h3>あと一歩</h3><p>{!hypothesisCorrect ? "仮説が証拠と一致していません。観察をもう一度比べよう。" : "推理は正解。次は試合目標も同時に達成しよう。"}</p>
              <button className="primary-button" onClick={() => openStage(stage)}>もう一度挑戦</button>
            </>
          )}
        </section>
      )}

      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
    </main>
  );
}

function GuideModal({ onClose }: { onClose: () => void }) {
  const glossary = [
    { title: "試合の基本", items: [["Down", "攻撃の回数。4回以内に10yd進むと更新"], ["Distance", "First Downまでの残り距離"], ["LOS", "プレー開始時にボールが置かれる線"], ["Red Zone", "相手End Zoneまで20yd以内"]] },
    { title: "攻撃ポジション", items: [["QB", "投げる・渡すを判断する司令塔"], ["RB", "主にボールを持って走る"], ["WR", "主にPassを受ける"], ["TE", "BlockとPass Catchの両方"], ["OL", "QBを守り、Runの道を作る5人"]] },
    { title: "守備ポジション", items: [["DL", "最前列でOLを突破する"], ["LB", "Runと短いPassを読む"], ["CB", "主にWRをCoverする"], ["Safety", "後方から深いPassを守る"]] },
    { title: "Formation", items: [["Singleback", "QB後方にRBが1人"], ["Shotgun", "QBがCenterから約5yd離れる"], ["Doubles", "Receiverが左右2人ずつ"], ["Trips", "片側にReceiverが3人"], ["Bunch", "Receiver約3人が近くに固まる"], ["Empty", "BackfieldにRBがいない"]] },
    { title: "守備の読み", items: [["Box", "LOS周辺のRunに参加できる範囲"], ["Man", "決められた相手を追うCoverage"], ["Zone", "決められたエリアを守るCoverage"], ["Blitz", "通常より多くの選手でQBへPressure"], ["1-high", "深いSafetyが1人"], ["2-high", "深いSafetyが2人"], ["Nickel", "DBを5人に増やした守備"]] },
  ];
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="遊び方">
      <section className="guide-modal">
        <button className="modal-close" onClick={onClose} aria-label="閉じる">×</button>
        <small>ROOKIE GLOSSARY</small><h2>超初心者用語集</h2>
        <div className="guide-steps"><div><b>1</b><span><strong>配置を見る</strong><em>人数、深さ、立ち位置に注目</em></span></div><div><b>2</b><span><strong>反応を引き出す</strong><em>FormationとMotionを変更</em></span></div><div><b>3</b><span><strong>仮説を試す</strong><em>Callと結果からRuleを絞る</em></span></div></div>
        <div className="glossary-groups">{glossary.map((group) => <section key={group.title}><h3>{group.title}</h3><div className="position-grid">{group.items.map(([term, desc]) => <div key={term}><b>{term}</b><span>{desc}</span></div>)}</div></section>)}</div>
        <button className="primary-button" onClick={onClose}>閉じる</button>
      </section>
    </div>
  );
}
