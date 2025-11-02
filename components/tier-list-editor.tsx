"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { X } from "lucide-react"

interface Image {
  id: string
  url: string
  name: string
}

interface TierListEditorProps {
  images: Image[]
}

type TierRank = "S" | "A" | "B" | "C" | "D" | "F" | "unranked"

const TIER_CONFIG = {
  S: { label: "S", color: "bg-red-500", textColor: "text-white" },
  A: { label: "A", color: "bg-orange-500", textColor: "text-white" },
  B: { label: "B", color: "bg-yellow-500", textColor: "text-white" },
  C: { label: "C", color: "bg-green-500", textColor: "text-white" },
  D: { label: "D", color: "bg-blue-500", textColor: "text-white" },
  F: { label: "F", color: "bg-purple-500", textColor: "text-white" },
}

export function TierListEditor({ images }: TierListEditorProps) {
  const [rankings, setRankings] = useState<Record<string, TierRank>>(
    images.reduce((acc, img) => ({ ...acc, [img.id]: "unranked" }), {}),
  )
  const [selectedImage, setSelectedImage] = useState<Image | null>(null)
  const [animatingImageId, setAnimatingImageId] = useState<string | null>(null)

  const moveToTier = (imageId: string, tier: TierRank) => {
    setAnimatingImageId(imageId)

    setTimeout(() => {
      setRankings((prev) => ({ ...prev, [imageId]: tier }))
      setAnimatingImageId(null)
      setSelectedImage(null)
    }, 400)
  }

  const getImagesForTier = (tier: TierRank) => {
    return images.filter((img) => rankings[img.id] === tier)
  }

  const handleImageClick = (image: Image) => {
    setSelectedImage(image)
  }

  return (
    <div className="space-y-4">
      {/* Tier Rows */}
      {(Object.keys(TIER_CONFIG) as TierRank[]).map((tier) => {
        const config = TIER_CONFIG[tier]
        const tierImages = getImagesForTier(tier)

        return (
          <Card key={tier} className="overflow-hidden">
            <div className="flex">
              {/* Tier Label */}
              <div
                className={`${config.color} ${config.textColor} w-20 flex items-center justify-center font-bold text-3xl flex-shrink-0`}
              >
                {config.label}
              </div>

              {/* Tier Content */}
              <div className="flex-1 p-4 min-h-[120px] bg-card">
                {tierImages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Нажмите на элемент чтобы добавить сюда
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {tierImages.map((image) => (
                      <button
                        key={image.id}
                        onClick={() => handleImageClick(image)}
                        className={`relative group ${animatingImageId === image.id ? "animate-in zoom-in-50 duration-300" : ""}`}
                      >
                        <img
                          src={image.url || "/placeholder.svg"}
                          alt={image.name}
                          className="w-20 h-20 object-cover rounded border-2 border-border hover:border-primary transition-colors cursor-pointer"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                          <span className="text-white text-xs font-medium">Изменить</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        )
      })}

      {/* Unranked Items Pool */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Элементы без ранга</h3>
        {getImagesForTier("unranked").length === 0 ? (
          <p className="text-muted-foreground text-center py-8">Все элементы распределены по рангам!</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {getImagesForTier("unranked").map((image) => (
              <button key={image.id} onClick={() => handleImageClick(image)} className="relative group">
                <img
                  src={image.url || "/placeholder.svg"}
                  alt={image.name}
                  className="w-24 h-24 object-cover rounded-lg border-2 border-border hover:border-primary transition-colors cursor-pointer"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-medium">Выбрать ранг</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg animate-in fade-in-0 duration-300">
          <div className="h-full w-full overflow-y-auto">
            <div className="min-h-full flex flex-col items-center justify-center p-6 md:p-12">
              {/* Close button */}
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>

              {/* Title */}
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-12 animate-in fade-in-50 slide-in-from-top-4 duration-500">
                Выберите ранг
              </h2>

              {/* Selected image preview */}
              <div className="flex flex-col items-center gap-6 p-8 bg-white/5 rounded-3xl border-2 border-white/20 mb-12 animate-in fade-in-50 zoom-in-95 duration-500">
                <img
                  src={selectedImage.url || "/placeholder.svg"}
                  alt={selectedImage.name}
                  className="w-48 h-48 md:w-64 md:h-64 object-cover rounded-2xl border-4 border-white/30 shadow-2xl"
                />
                <p className="font-bold text-2xl md:text-3xl text-white text-center">{selectedImage.name}</p>
              </div>

              {/* Rank buttons grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 w-full max-w-6xl mb-8">
                {(Object.keys(TIER_CONFIG) as TierRank[]).map((tier, index) => {
                  const config = TIER_CONFIG[tier]
                  const isCurrentRank = rankings[selectedImage.id] === tier

                  return (
                    <button
                      key={tier}
                      onClick={() => moveToTier(selectedImage.id, tier)}
                      className={`relative h-40 md:h-48 rounded-2xl transition-all hover:scale-105 active:scale-95 border-4 shadow-2xl hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] animate-in fade-in-0 zoom-in-95 duration-500 ${config.color}`}
                      style={{
                        animationDelay: `${index * 80}ms`,
                        borderColor: isCurrentRank ? "#fff" : "transparent",
                      }}
                    >
                      <div className="flex flex-col items-center justify-center h-full gap-3 text-white">
                        <span className="text-6xl md:text-7xl font-black drop-shadow-2xl">{config.label}</span>
                        <span className="text-lg md:text-xl font-bold opacity-90">
                          {tier === "S" && "Лучший"}
                          {tier === "A" && "Отличный"}
                          {tier === "B" && "Хороший"}
                          {tier === "C" && "Средний"}
                          {tier === "D" && "Плохой"}
                          {tier === "F" && "Худший"}
                        </span>
                        {isCurrentRank && (
                          <span className="absolute top-3 right-3 text-sm bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm">
                            Текущий
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Remove from rank button */}
              <button
                onClick={() => moveToTier(selectedImage.id, "unranked")}
                className="w-full max-w-md h-16 rounded-xl bg-white/10 hover:bg-white/20 border-2 border-white/30 text-white text-xl font-semibold transition-all hover:scale-105 animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: "480ms" }}
              >
                Убрать из ранга
              </button>

              {/* ESC hint */}
              <p
                className="text-white/50 mt-8 text-sm animate-in fade-in-0 duration-700"
                style={{ animationDelay: "600ms" }}
              >
                Нажмите ESC или кликните вне меню чтобы закрыть
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
