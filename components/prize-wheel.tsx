"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { WinPopup } from "./win-popup"
import { Confetti } from "./confetti"

const SEGMENTS = [
  { label: "BOA SORTE", color: "#dc2626", textColor: "#ffffff" },
  { label: "10 MT", color: "#22c55e", textColor: "#ffffff" },
  { label: "100 MT", color: "#3b82f6", textColor: "#ffffff" },
  { label: "500 MT", color: "#a855f7", textColor: "#ffffff" },
  { label: "1.000 MT", color: "#f97316", textColor: "#ffffff" },
  { label: "5.000 MT", color: "#06b6d4", textColor: "#ffffff" },
  { label: "10.000 MT", color: "#ec4899", textColor: "#ffffff" },
]

const SEGMENT_ANGLE = 360 / SEGMENTS.length

const BOA_SORTE_INDEX = 0
const MT_5000_INDEX = 5

function playWinSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  const notes = [523.25, 659.25, 783.99, 1046.5]

  notes.forEach((freq, i) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime)

    const startTime = audioContext.currentTime + i * 0.15
    gainNode.gain.setValueAtTime(0, startTime)
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05)
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4)

    oscillator.start(startTime)
    oscillator.stop(startTime + 0.4)
  })
}

function playSpinningSound(duration: number) {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  const maxTicks = 40

  const playTick = (delay: number, volume: number) => {
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.type = "triangle"
    oscillator.frequency.setValueAtTime(600 + Math.random() * 200, audioContext.currentTime + delay)

    gainNode.gain.setValueAtTime(volume, audioContext.currentTime + delay)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + delay + 0.08)

    oscillator.start(audioContext.currentTime + delay)
    oscillator.stop(audioContext.currentTime + delay + 0.08)
  }

  let currentDelay = 0
  for (let i = 0; i < maxTicks; i++) {
    const progress = i / maxTicks
    const interval = 0.05 + progress * progress * 0.2
    const volume = 0.15 - progress * 0.1
    playTick(currentDelay, Math.max(0.02, volume))
    currentDelay += interval
  }
}

export function PrizeWheel() {
  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [spinCount, setSpinCount] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const lastShakeTime = useRef(0)
  const shakeThreshold = 15

  const spinWheel = useCallback(
    (targetIndex: number) => {
      if (isSpinning || isBlocked) return

      setIsSpinning(true)
      playSpinningSound(4000)

      const segmentStartAngle = targetIndex * SEGMENT_ANGLE
      const segmentCenterAngle = segmentStartAngle + SEGMENT_ANGLE / 2
      const currentRotationMod = rotation % 360
      const targetRotation = 360 - segmentCenterAngle

      let rotationNeeded = targetRotation - currentRotationMod
      if (rotationNeeded < 0) rotationNeeded += 360

      const fullRotations = (5 + Math.floor(Math.random() * 3)) * 360
      const finalRotation = rotation + fullRotations + rotationNeeded

      setRotation(finalRotation)

      setTimeout(() => {
        setIsSpinning(false)
        const newSpinCount = spinCount + 1
        setSpinCount(newSpinCount)

        if (newSpinCount >= 2) {
          setIsBlocked(true)
          setTimeout(() => {
            playWinSound()
            setShowConfetti(true)
            setShowPopup(true)
          }, 500)
        }
      }, 4000)
    },
    [isSpinning, isBlocked, spinCount, rotation],
  )

  useEffect(() => {
    const handleShake = (event: DeviceMotionEvent) => {
      if (isSpinning || isBlocked) return

      const acceleration = event.accelerationIncludingGravity
      if (!acceleration) return

      const { x, y, z } = acceleration
      const totalAcceleration = Math.sqrt((x || 0) ** 2 + (y || 0) ** 2 + (z || 0) ** 2)

      const now = Date.now()
      if (totalAcceleration > shakeThreshold && now - lastShakeTime.current > 1000) {
        lastShakeTime.current = now
        const targetIndex = spinCount === 0 ? BOA_SORTE_INDEX : 5 // Updated line
        spinWheel(targetIndex)
      }
    }

    if (typeof (DeviceMotionEvent as any).requestPermission === "function") {
      ;(DeviceMotionEvent as any)
        .requestPermission()
        .then((permissionState: string) => {
          if (permissionState === "granted") {
            window.addEventListener("devicemotion", handleShake)
          }
        })
        .catch(console.error)
    } else {
      window.addEventListener("devicemotion", handleShake)
    }

    return () => {
      window.removeEventListener("devicemotion", handleShake)
    }
  }, [spinWheel, isSpinning, isBlocked, spinCount])

  const handleClick = () => {
    if (isSpinning || isBlocked) return
    const targetIndex = spinCount === 0 ? BOA_SORTE_INDEX : 5 // Updated line
    spinWheel(targetIndex)
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 relative">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-black text-primary mb-3 tracking-tight">Abano da Olabet</h1>
        <p className="text-xl sm:text-2xl font-bold text-foreground mt-4 text-balance px-2">
          Abana na Olabet e ganha prêmios
        </p>
      </header>

      {/* Wheel Container */}
      <div className="relative flex items-center justify-center my-4">
        {/* Pointer Arrow - Right side */}
        <div className="absolute right-[-15px] z-30">
          <svg width="40" height="40" viewBox="0 0 40 40">
            <defs>
              <linearGradient id="pointerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#b8860b" />
              </linearGradient>
            </defs>
            <polygon points="0,20 35,8 35,32" fill="url(#pointerGradient)" stroke="#8b7500" strokeWidth="2" />
          </svg>
        </div>

        {/* Wheel */}
        <div className="relative cursor-pointer" onClick={handleClick}>
          {/* Outer golden ring */}
          <div
            className="absolute inset-[-12px] rounded-full"
            style={{
              background: "linear-gradient(145deg, #ffd700, #b8860b)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            }}
          />

          {/* Wheel SVG */}
          <svg
            width="280"
            height="280"
            viewBox="0 0 280 280"
            className="relative z-10"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none",
            }}
          >
            <defs>
              <radialGradient id="centerGold" cx="30%" cy="30%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="100%" stopColor="#b8860b" />
              </radialGradient>
            </defs>

            {/* Segments */}
            {SEGMENTS.map((segment, index) => {
              const startAngle = index * SEGMENT_ANGLE
              const endAngle = startAngle + SEGMENT_ANGLE
              const startRad = (startAngle * Math.PI) / 180
              const endRad = (endAngle * Math.PI) / 180
              const midRad = ((startAngle + SEGMENT_ANGLE / 2) * Math.PI) / 180

              const x1 = 140 + 130 * Math.cos(startRad)
              const y1 = 140 + 130 * Math.sin(startRad)
              const x2 = 140 + 130 * Math.cos(endRad)
              const y2 = 140 + 130 * Math.sin(endRad)

              const textX = 140 + 85 * Math.cos(midRad)
              const textY = 140 + 85 * Math.sin(midRad)
              const textRotation = startAngle + SEGMENT_ANGLE / 2

              return (
                <g key={index}>
                  <path
                    d={`M 140 140 L ${x1} ${y1} A 130 130 0 0 1 ${x2} ${y2} Z`}
                    fill={segment.color}
                    stroke="#d4af37"
                    strokeWidth="2"
                  />
                  <text
                    x={textX}
                    y={textY}
                    fill={segment.textColor}
                    fontSize={segment.label.length > 8 ? "10" : "12"}
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                  >
                    {segment.label}
                  </text>
                </g>
              )
            })}

            {/* Center hub */}
            <circle cx="140" cy="140" r="30" fill="url(#centerGold)" stroke="#8b7500" strokeWidth="3" />
          </svg>
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center mt-8 space-y-4">
        <div
          className={`inline-flex items-center gap-3 px-6 py-3 bg-card rounded-2xl shadow-lg border border-border/50 ${
            !isBlocked && !isSpinning ? "shake-hint" : ""
          }`}
        >
          <span className="text-3xl">📱</span>
          <span className="font-bold text-foreground text-lg">
            {isBlocked ? "Jogo finalizado!" : isSpinning ? "Girando..." : "Abana o celular para jogar"}
          </span>
        </div>

        <p className="text-sm text-muted-foreground font-medium">
          {isBlocked
            ? "Voce ja usou suas tentativas"
            : `Tens ${2 - spinCount} tentativa${2 - spinCount !== 1 ? "s" : ""} gratis. Abana o celular para jogar.`}
        </p>

        <p className="text-xs text-muted-foreground/60">(No computador, clique na roleta para testar)</p>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-10 pb-6 text-center">
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-3">
          <a href="#" className="hover:text-primary transition-colors font-medium">
            Termos de Uso
          </a>
          <span className="text-muted-foreground/40">|</span>
          <a href="#" className="hover:text-primary transition-colors font-medium">
            Politica de Privacidade
          </a>
        </div>
        <p className="text-xs text-muted-foreground/60">© 2025 Olabet - Todos os direitos reservados</p>
      </footer>

      {showConfetti && <Confetti />}
      {showPopup && <WinPopup onClose={() => setShowPopup(false)} />}
    </div>
  )
}
