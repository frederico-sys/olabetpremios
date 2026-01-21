"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Confetti } from "./confetti"

interface WinPopupProps {
  onClose: () => void
}

export function WinPopup({ onClose }: WinPopupProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger animation after mount
    setTimeout(() => setIsVisible(true), 50)
  }, [])

  const handleRegister = () => {
    window.open("https://tracking.olabet.co.mz/C.ashx?btag=a_3283b_7c_&affid=3169&siteid=3283&adid=7&c=", "_blank")
  }

  return (
    <>
      <Confetti />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-sm">
        <div
          className={`relative bg-card rounded-2xl shadow-2xl max-w-sm w-full p-6 transform transition-all duration-500 ${
            isVisible ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          {/* Title */}
          <h2 className="text-2xl font-bold text-center text-primary mb-4">Parabéns!</h2>

          {/* Message */}
          <div className="text-center space-y-3 mb-6">
            <p className="text-xl font-semibold text-foreground">
              Você ganhou <span className="text-primary">5.000MT</span>!
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              O seu ganho está disponível no site da Olabet.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Registre-se, faça um depósito de qualquer valor e obtenha o seu ganho via{" "}
              <span className="font-medium text-foreground">M-Pesa</span> ou{" "}
              <span className="font-medium text-foreground">E-Mola</span> 🎉
            </p>
          </div>

          {/* Register Button */}
          <Button
            onClick={handleRegister}
            className="w-full py-6 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-lg transform hover:scale-[1.02] transition-all"
          >
            REGISTRAR-SE AGORA
          </Button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
      </div>
    </>
  )
}
