"use client";

import { useEffect, useState } from "react";

type Lesson = {
  id: number;
  tag: string;
  title: string;
  summary: string;
  points: { title: string; body: string }[];
  visual: "downs" | "field" | "offense" | "defense" | "formation" | "personnel" | "coverage" | "read";
  quiz: { question: string; options: string[]; answer: number; explanation: string };
};

const lessons: Lesson[] = [
  {
    id: 1, tag: "THE GAME", title: "まず、何を競うの？", summary: "攻撃は前進して得点を狙い、守備はそれを止めます。",
    visual: "downs",
    points: [
      { title: "攻撃と守備", body: "ボールを持つ側がオフェンス。前進を止める側がディフェンスです。攻撃権が交代すると役割も入れ替わります。" },
      { title: "4回で10yd", body: "攻撃は4回のプレー以内に10yd進めば、また新しい4回をもらえます。これがFirst Downです。" },
      { title: "得点", body: "相手End Zoneへボールを運ぶTouchdownは6点。まずは『10ydずつ更新するゲーム』と考えれば大丈夫です。" },
    ],
    quiz: { question: "3rd & 2 はどういう意味？", options: ["残り3回で2yd", "3回目のプレーで、あと2yd", "3点差で残り2分"], answer: 1, explanation: "3rdは3回目のDown、2はFirst Downまで残り2ydという意味です。" },
  },
  {
    id: 2, tag: "THE FIELD", title: "フィールドの見方", summary: "11人対11人が、ボールの置かれた線を挟んで向き合います。",
    visual: "field",
    points: [
      { title: "Line of Scrimmage", body: "プレー開始前にボールが置かれる仮想の線。略してLOS。攻撃と守備はこの線を挟んで並びます。" },
      { title: "End Zone", body: "フィールド両端の得点エリア。攻撃は相手側のEnd Zoneへ向かいます。" },
      { title: "Red Zone", body: "相手End Zoneまで20yd以内のエリア。得点が近い一方、使える奥行きが狭くなります。" },
    ],
    quiz: { question: "LOSは何を表す線？", options: ["First Downの位置", "プレー開始時のボール位置", "End Zoneの中央"], answer: 1, explanation: "LOSはスナップ前のボールを通る線です。毎プレー移動します。" },
  },
  {
    id: 3, tag: "OFFENSE", title: "攻撃のポジション", summary: "投げる、走る、受ける、守る。役割を4グループで覚えます。",
    visual: "offense",
    points: [
      { title: "QB｜Quarterback", body: "ボールを受け取り、投げる・RBへ渡す・自分で走るを判断する攻撃の司令塔です。" },
      { title: "RB / WR / TE", body: "RBは主に走る選手。WRは主にパスを受ける選手。TEはBlockとPass Catchの両方を担当します。" },
      { title: "OL｜Offensive Line", body: "QBの前に並ぶ大きな5人。QBを守り、RBが走る道を作ります。通常はボールを受けません。" },
    ],
    quiz: { question: "QBの前に並ぶ5人は？", options: ["WR", "OL", "CB"], answer: 1, explanation: "OLが壁を作ります。中央でボールを渡す選手がCenterです。" },
  },
  {
    id: 4, tag: "DEFENSE", title: "守備のポジション", summary: "前・中央・後ろの3層で、ランとパスを止めます。",
    visual: "defense",
    points: [
      { title: "DL｜Defensive Line", body: "LOSのすぐ前に並び、OLを突破してRBやQBを止めます。" },
      { title: "LB｜Linebacker", body: "DLの後ろに並び、Runと短いPassの両方を読みます。BlitzでQBへ向かうこともあります。" },
      { title: "CB / S｜Defensive Back", body: "CBは主にWRを守り、Safetyは守備の後方から深いPassを防ぎます。" },
    ],
    quiz: { question: "一番深い位置からPassを警戒するのは？", options: ["Safety", "Center", "Running Back"], answer: 0, explanation: "Safetyは守備の最後尾にいることが多く、深いPassを消します。" },
  },
  {
    id: 5, tag: "FORMATION", title: "フォーメーションって何？", summary: "プレー前の並び方です。名前を分解すると意味が見えます。",
    visual: "formation",
    points: [
      { title: "名前は組み合わせ", body: "『Shotgun Doubles』なら、ShotgunがQBの立ち位置、DoublesがReceiverの並びを表します。全部を一語として暗記する必要はありません。" },
      { title: "Singleback / Shotgun", body: "SinglebackはQBの後ろにRBが1人。ShotgunはQBがCenterから約5yd離れてスナップを受ける形です。" },
      { title: "Doubles / Trips / Bunch", body: "Doublesは左右にReceiverが2人ずつ。Tripsは片側に3人。Bunchは3人ほどが近くに固まった並びです。Rightなら右側がその形です。" },
    ],
    quiz: { question: "Shotgun Doubles の意味は？", options: ["QBが離れて立ち、Receiverが左右2人ずつ", "RBが2人並ぶ", "守備が2人Blitzする"], answer: 0, explanation: "Shotgun＝QBの位置、Doubles＝Receiverが2×2の並びです。" },
  },
  {
    id: 6, tag: "PERSONNEL", title: "11 Personnelの数字", summary: "最初の数字はRB、次の数字はTEの人数です。",
    visual: "personnel",
    points: [
      { title: "11 Personnel", body: "『イレブン』と読みます。RBが1人、TEが1人。対象となる5人から引いてWRは3人です。" },
      { title: "12 Personnel", body: "『トゥエルブ』と読みます。RBが1人、TEが2人、WRが2人。11より重く、RunもPassもできます。" },
      { title: "人数で守備も変わる", body: "WRが増えると守備は速いDBを増やしやすく、TEが増えると大きな選手を残しやすくなります。" },
    ],
    quiz: { question: "11 Personnelの内訳は？", options: ["QB1人・WR1人", "RB1人・TE1人・WR3人", "RB1人・TE1人・WR1人"], answer: 1, explanation: "数字はRBとTE。残りのSkill PlayerがWRなので3人です。" },
  },
  {
    id: 7, tag: "COVERAGE", title: "ManとZoneを見分ける", summary: "誰を見るか、場所を見るか。Motionが大きな手掛かりです。",
    visual: "coverage",
    points: [
      { title: "Man Coverage", body: "守備者が担当する相手を追いかけます。WRがMotionしてCBもついて動けばManの可能性が上がります。" },
      { title: "Zone Coverage", body: "守備者が担当エリアを守り、入ってきたReceiverを受け渡します。Motion時は全体が少しずれるだけの場合があります。" },
      { title: "1-high / 2-high", body: "深いSafetyが1人なら1-high、2人なら2-high。Coverage候補を絞る最初の手掛かりです。" },
    ],
    quiz: { question: "MotionしたWRをCBが反対側まで追った。何が有力？", options: ["Man Coverage", "Zone Coverage", "必ずRun"], answer: 0, explanation: "担当選手について動くのはMan Coverageの代表的な手掛かりです。" },
  },
  {
    id: 8, tag: "FIRST READ", title: "最初の読み方", summary: "最初からCoverage名を当てなくても、3つ見れば判断できます。",
    visual: "read",
    points: [
      { title: "① Boxの人数", body: "ボール周辺に守備者が多ければRunは難しくなり、外側のPassに空間ができやすくなります。" },
      { title: "② Safetyの人数", body: "深いSafetyが1人か2人かを見ます。1人なら中央、2人なら左右を分担していることが多いです。" },
      { title: "③ Motionへの反応", body: "1人がついて来るか、全体がずれるかを見ます。ここまで分かれば、完璧な用語知識がなくてもPlayを選べます。" },
    ],
    quiz: { question: "Boxに8人いてRunが厚そう。まず考える選択肢は？", options: ["中央へ同じRunだけ", "空いた外側への短いPass", "何も見ずに決める"], answer: 1, explanation: "守備が中央へ人数を使った分、外側や短いPassに空間が生まれやすくなります。" },
  },
];

function LessonVisual({ type }: { type: Lesson["visual"] }) {
  if (type === "downs") return <div className="academy-downs"><span className="active">1st</span><i>→</i><span>2nd</span><i>→</i><span>3rd</span><i>→</i><span>4th</span><b>10 YARDS</b></div>;
  if (type === "field") return <div className="academy-field"><em>END ZONE</em><i>LOS</i><b>OFFENSE →</b><span>RED ZONE</span></div>;
  if (type === "formation") return <div className="formation-equation"><div><b>SHOTGUN</b><span>QBの位置</span></div><i>＋</i><div><b>DOUBLES</b><span>WRの並び</span></div><strong>=</strong><em>SHOTGUN<br />DOUBLES</em></div>;
  if (type === "personnel") return <div className="personnel-math"><strong>1</strong><span>RB</span><strong>1</strong><span>TE</span><i>＋</i><strong>3</strong><span>WR</span><b>11 PERSONNEL</b></div>;
  const labels = type === "offense" ? ["WR", "LT", "LG", "C", "RG", "RT", "TE", "QB", "RB"] : type === "defense" ? ["CB", "DE", "DT", "DT", "DE", "CB", "LB", "LB", "S"] : type === "coverage" ? ["CB→WR", "LB", "S", "S", "CB→WR"] : ["BOX", "1-HIGH", "MOTION"];
  return <div className={`academy-lineup ${type}`}>{labels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}</div>;
}

export function BeginnerAcademy({ onBack, onGlossary }: { onBack: () => void; onGlossary: () => void }) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = localStorage.getItem("read-the-field-academy");
        if (stored) setCompleted(JSON.parse(stored));
      } catch { /* optional local progress */ }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const activeLesson = lessons.find((lesson) => lesson.id === activeId);
  const answerCorrect = activeLesson && selectedAnswer === activeLesson.quiz.answer;

  function openLesson(id: number) { setActiveId(id); setSelectedAnswer(null); }
  function completeLesson() {
    if (!activeLesson || !answerCorrect) return;
    const nextCompleted = completed.includes(activeLesson.id) ? completed : [...completed, activeLesson.id];
    setCompleted(nextCompleted);
    try { localStorage.setItem("read-the-field-academy", JSON.stringify(nextCompleted)); } catch { /* optional */ }
    if (activeLesson.id < lessons.length) openLesson(activeLesson.id + 1);
    else setActiveId(null);
  }

  if (activeLesson) {
    return (
      <main className="app-shell academy-screen">
        <header className="screen-header academy-header">
          <button className="icon-button" onClick={() => setActiveId(null)} aria-label="レッスン一覧へ戻る">←</button>
          <div><small>ROOKIE CAMP · LESSON {activeLesson.id}/8</small><h2>{activeLesson.title}</h2></div>
          <span className="progress-pill">{Math.round((activeLesson.id / 8) * 100)}%</span>
        </header>
        <div className="lesson-progress"><i style={{ width: `${(activeLesson.id / 8) * 100}%` }} /></div>
        <section className="lesson-hero">
          <span>{activeLesson.tag}</span><h1>{activeLesson.title}</h1><p>{activeLesson.summary}</p>
          <LessonVisual type={activeLesson.visual} />
        </section>
        <section className="lesson-points">
          {activeLesson.points.map((point, index) => <article key={point.title}><b>{String(index + 1).padStart(2, "0")}</b><div><h3>{point.title}</h3><p>{point.body}</p></div></article>)}
        </section>
        <section className="academy-quiz">
          <small>CHECK YOUR READ</small><h2>{activeLesson.quiz.question}</h2>
          <div>{activeLesson.quiz.options.map((option, index) => <button key={option} className={selectedAnswer === index ? "selected" : ""} onClick={() => setSelectedAnswer(index)}><i>{String.fromCharCode(65 + index)}</i>{option}</button>)}</div>
          {selectedAnswer !== null && <p className={answerCorrect ? "correct" : "wrong"}><strong>{answerCorrect ? "正解！" : "もう一度考えてみよう"}</strong>{activeLesson.quiz.explanation}</p>}
          <button className="primary-button" disabled={!answerCorrect} onClick={completeLesson}>{activeLesson.id === 8 ? "キャンプを修了する" : "次のレッスンへ"} <span>→</span></button>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell academy-screen">
      <header className="screen-header academy-header">
        <button className="icon-button" onClick={onBack} aria-label="ホームに戻る">←</button>
        <div><small>AMERICAN FOOTBALL 101</small><h2>超初心者キャンプ</h2></div>
        <span className="progress-pill">{completed.length}/8</span>
      </header>
      <section className="academy-intro"><span>NO KNOWLEDGE NEEDED</span><h1>知識ゼロから、<br />フィールドを読めるまで。</h1><p>用語を暗記するのではなく、「何を見ると何が分かるか」を8つの短いレッスンで学びます。</p><button onClick={onGlossary}>いつでも使える用語集を見る →</button></section>
      <div className="academy-list">
        {lessons.map((lesson) => <button key={lesson.id} className={completed.includes(lesson.id) ? "completed" : ""} onClick={() => openLesson(lesson.id)}><span>{completed.includes(lesson.id) ? "✓" : String(lesson.id).padStart(2, "0")}</span><div><small>{lesson.tag}</small><strong>{lesson.title}</strong><em>{lesson.summary}</em></div><i>→</i></button>)}
      </div>
    </main>
  );
}
