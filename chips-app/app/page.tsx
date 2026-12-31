"use client";

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import chipLevels from "./chip.json";

const DEFAULT_LEVEL_SECONDS = 10 * 60; // 10분

const PLAY_ICON = <path d="m8 5 12 7-12 7V5Z" />;
const PAUSE_ICON = <path d="M8 5h3v14H8zM13 5h3v14h-3z" />;
const COUNTDOWN_AUDIO_SRC = "/3-second-countdown-full.wav";

export default function Home() {
  const router = useRouter();
  const [level, setLevel] = useState(1);
  const [remaining, setRemaining] = useState(DEFAULT_LEVEL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [levelSeconds, setLevelSeconds] = useState(DEFAULT_LEVEL_SECONDS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMinutes, setEditMinutes] = useState(10);
  const [editSeconds, setEditSeconds] = useState(0);

  const remainingRef = useRef(DEFAULT_LEVEL_SECONDS);
  const levelSecondsRef = useRef(DEFAULT_LEVEL_SECONDS);
  const autoPlayRef = useRef(true);
  const countdownAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    levelSecondsRef.current = levelSeconds;
  }, [levelSeconds]);

  // 레벨 타이머 (레벨 시간마다 블라인드 2배, 레벨 +1)
  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      remainingRef.current -= 1;

      if (remainingRef.current <= 0) {
        if (autoPlayRef.current) {
          remainingRef.current = levelSecondsRef.current;
          setLevel((prev) => Math.min(prev + 1, chipLevels.length));
        } else {
          // autoPlay 해제 시 다음 레벨로 넘어가지 않고 00:00에서 정지합니다.
          remainingRef.current = 0;
          setRemaining(0);
          setIsRunning(false);
          return;
        }
      }

      setRemaining(remainingRef.current);
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  // 레벨 종료 3초 전 카운트다운 시작 시 효과음 재생
  useEffect(() => {
    if (!isRunning || remaining !== 3) return;

    const audio = countdownAudioRef.current ?? new Audio(COUNTDOWN_AUDIO_SRC);
    countdownAudioRef.current = audio;
    audio.currentTime = 0;
    audio.play().catch(() => {
      // 자동재생이 차단된 경우 무시
    });
  }, [remaining, isRunning]);

  // 일시정지/리셋 시 재생 중인 카운트다운 효과음 중단
  useEffect(() => {
    if (isRunning) return;

    const audio = countdownAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [isRunning]);

  const resetRemaining = (seconds: number) => {
    remainingRef.current = seconds;
    setRemaining(seconds);
  };

  const handlePlay = () => {
    // autoPlay 해제로 00:00에서 멈춘 뒤 재생하면 같은 레벨을 처음부터 다시 시작합니다.
    if (!isRunning && remainingRef.current <= 0) {
      resetRemaining(levelSecondsRef.current);
    }

    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setLevel(1);
    resetRemaining(levelSecondsRef.current);
  };

  // 레벨 수동 조절 (1 ~ chipLevels.length(12))
  const handleLevelUp = () => setLevel((prev) => Math.min(prev + 1, chipLevels.length));
  const handleLevelDown = () => setLevel((prev) => Math.max(prev - 1, 1));

  // 시간 조절 모달 (분/초)
  const openModal = () => {
    setEditMinutes(Math.floor(levelSeconds / 60));
    setEditSeconds(levelSeconds % 60);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleMinuteUp = () => setEditMinutes((prev) => prev + 1);
  const handleMinuteDown = () => setEditMinutes((prev) => Math.max(0, prev - 1));

  const handleSecondUp = () => {
    if (editSeconds >= 59) {
      setEditSeconds(0);
      setEditMinutes((prev) => prev + 1);
    } else {
      setEditSeconds((prev) => prev + 1);
    }
  };

  const handleSecondDown = () => {
    if (editSeconds > 0) {
      setEditSeconds((prev) => prev - 1);
    } else if (editMinutes > 0) {
      setEditMinutes((prev) => prev - 1);
      setEditSeconds(59);
    }
  };

  const handleApply = () => {
    const total = editMinutes * 60 + editSeconds;

    if (total <= 0) {
      window.alert("시간을 1초 이상으로 설정하세요.");
      return;
    }

    // 레벨 시간과 현재 남은 시간을 새로 설정한 값으로 변경합니다.
    setLevelSeconds(total);
    levelSecondsRef.current = total;
    resetRemaining(total);
    setIsModalOpen(false);
  };

  const timerText = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(
    remaining % 60,
  ).padStart(2, "0")}`;

  // 레벨 종료 3초 전(3 → 2 → 1)에만 카운트다운을 표시
  const countdown = isRunning && remaining > 0 && remaining <= 3 ? remaining : null;

  const index = Math.min(level, chipLevels.length) - 1;
  const currentChips = chipLevels[index];
  const nextChips = chipLevels[index + 1] ?? currentChips;

  const smallBlind = currentChips.small.toLocaleString("ko-KR");
  const bigBlind = currentChips.big.toLocaleString("ko-KR");
  const nextSmallBlind = nextChips.small.toLocaleString("ko-KR");
  const nextBigBlind = nextChips.big.toLocaleString("ko-KR");

  return (
    <div>
      <div className="phone">
        <header className="topbar">
          <h1>Holdem Timer</h1>
          <div className="top-actions">
            <button className="ranking" type="button" aria-label="총합 순위표" onClick={() => router.push("/memberTotal")}>
              RANKING
            </button>
            <button className="ranking" type="button" onClick={() => router.push("/memberList")}>
              SCORE
            </button>
          </div>
        </header>

        <main className="timer-card">
          <section className="level-control" aria-label="레벨 선택">
            <button className="level-arrow previous" type="button" aria-label="이전 레벨" onClick={handleLevelDown}>
              <svg viewBox="0 0 24 24"><path d="M8 5 3 12l5 7V5Zm3 0v14l10-7-10-7Z"/></svg>
            </button>
            <div className="level">
              <span>LEVEL</span>
              <strong>{level}</strong>
            </div>
            <button className="level-arrow next" type="button" aria-label="다음 레벨" onClick={handleLevelUp}>
              <svg viewBox="0 0 24 24"><path d="M16 5 21 12l-5 7V5Zm-3 0v14L3 12l10-7Z"/></svg>
            </button>
          </section>

          <section className="time-area">
            <div className="timer" onClick={openModal} style={{ cursor: "pointer" }}>{timerText}</div>
            <div className="blinds-label">BLINDS</div>
            <div className="blinds"><span className="blind-small">{smallBlind}</span> / <span className="blind-big">{bigBlind}</span></div>
          </section>

          <div className="separator"></div>
          <div className="next-blinds">NEXT · <span className="next-blind-small">{nextSmallBlind}</span> / <span className="next-blind-big">{nextBigBlind}</span></div>

          <div>
            <button className="reset-btn" type="button" onClick={handleReset}>Reset</button>
          </div>

          <div className="controls">
            <button
              className="play"
              type="button"
              onClick={handlePlay}
              aria-label={isRunning ? "일시정지" : "시작"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">{isRunning ? PAUSE_ICON : PLAY_ICON}</svg>
            </button>
            <span className="toggle-check"><input type="checkbox" id="autoPlay" checked={autoPlay} onChange={(e) => setAutoPlay(e.target.checked)} /> <label htmlFor="autoPlay">AUTO</label></span>
          </div>

          <section className="chip-legend" aria-label="칩 금액 안내">
            <div className="chip-item"><img src="/chip-blue.svg" alt="" /><strong>100</strong></div>
            <div className="chip-item"><img src="/chip-red.svg" alt="" /><strong>1,000</strong></div>
            <div className="chip-item"><img src="/chip-dark.svg" alt="" /><strong>10,000</strong></div>
          </section>
        </main>
        <div className="home-indicator"><span></span></div>
      </div>

      {countdown !== null && (
        <div className="countdown-overlay">
          <span className="countdown-value">{countdown}</span>
        </div>
      )}

      <div className="modal-backdrop" id="modalBackdrop" hidden={!isModalOpen}>
        <section className="time-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <button className="close-button" id="closeModal" aria-label="닫기" onClick={closeModal}>×</button>
          <h1 className="modal-title" id="modalTitle">시간 조절</h1>

          <div className="time-picker" aria-label="시간 설정">
            <div className="time-unit">
              <button className="adjust-button" id="minuteUp" aria-label="분 증가" onClick={handleMinuteUp}>+</button>
              <output className="time-value" id="minuteValue">{editMinutes}</output>
              <button className="adjust-button" id="minuteDown" aria-label="분 감소" onClick={handleMinuteDown}>−</button>
              <span className="unit-label">분</span>
            </div>

            <div className="time-separator" aria-hidden="true">:</div>

            <div className="time-unit">
              <button className="adjust-button" id="secondUp" aria-label="초 증가" onClick={handleSecondUp}>+</button>
              <output className="time-value" id="secondValue">{String(editSeconds).padStart(2, "0")}</output>
              <button className="adjust-button" id="secondDown" aria-label="초 감소" onClick={handleSecondDown}>−</button>
              <span className="unit-label">초</span>
            </div>
          </div>

          <div className="main-actions">
            <button className="action-button cancel-button" id="cancelButton" onClick={closeModal}>취소</button>
            <button className="action-button apply-button" id="applyButton" onClick={handleApply}>적용</button>
          </div>

          {/* <div className="bulk-section">
            <p className="bulk-title">전체 레벨 시간 일괄 변경</p>
            <div className="bulk-controls">
              <button className="adjust-button" id="bulkDown" aria-label="일괄 변경 분 감소">−</button>
              <div className="bulk-value">
                <strong id="bulkValue">10</strong>
                <span>분</span>
              </div>
              <button className="adjust-button" id="bulkUp" aria-label="일괄 변경 분 증가">+</button>
              <button className="bulk-apply" id="bulkApply">전체 적용</button>
            </div>
          </div> */}
        </section>
      </div>
    </div>
  );
}
