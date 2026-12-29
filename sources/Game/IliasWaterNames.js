import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export const WATER_BODIES = [
    { x: 2, z: -96, label: 'পদ্মা নদী • Padma River', accent: '#38bdf8', mapOffset: { x: 0.22, y: 0.04 }, spawn: { x: 2, z: -82, rotation: Math.PI / 2 } },
    { x: 28, z: -66, label: 'নীল পুকুর • Blue Pond', accent: '#60a5fa', mapOffset: { x: 0.08, y: 0.01 }, spawn: { x: 22, z: -56, rotation: 1.03 } },
    { x: 92, z: 0, label: 'মেঘনা নদী • Meghna River', accent: '#22d3ee', mapOffset: { x: -0.07, y: 0 }, spawn: { x: 78, z: 0, rotation: 0 } },
    { x: -74, z: 25, label: 'যমুনা নদী • Jamuna River', accent: '#38bdf8', spawn: { x: -60, z: 20, rotation: -2.8 } },
    { x: 82, z: 42, label: 'কর্ণফুলী নদী • Karnaphuli River', accent: '#2dd4bf', mapOffset: { x: -0.04, y: 0 }, spawn: { x: 68, z: 36, rotation: -0.4 } },
    { x: 0, z: 72, label: 'সুরমা লেক • Surma Lake', accent: '#60a5fa', mapOffset: { x: 0.04, y: 0.03 }, spawn: { x: 0, z: 58, rotation: -Math.PI / 2 } },
    { x: -72, z: -76, label: 'শান্ত পুকুর • Calm Pool', accent: '#7dd3fc', mapOffset: { x: -0.05, y: 0.06 }, spawn: { x: -60, z: -66, rotation: 2.45 } },
    // Additional smaller ponds & water bodies
    { x: 18, z: -38, label: 'শাপলা পুকুর • Shapla Pond', accent: '#38bdf8', spawn: { x: 12, z: -28, rotation: 1.03 } },
    { x: -42, z: -38, label: 'পদ্ম পুকুর • Lotus Pond', accent: '#60a5fa', spawn: { x: -32, z: -30, rotation: 2.47 } },
    { x: 56, z: -28, label: 'সবুজ পুকুর • Green Pond', accent: '#34d399', spawn: { x: 46, z: -22, rotation: 0.54 } },
    { x: -32, z: 54, label: 'মুক্তা পুকুর • Pearl Pond', accent: '#7dd3fc', spawn: { x: -24, z: 44, rotation: -2.25 } },
    { x: 54, z: 68, label: 'সোনালি পুকুর • Golden Pond', accent: '#2dd4bf', spawn: { x: 44, z: 58, rotation: -0.79 } },
    { x: -92, z: -22, label: 'রূপালী পুকুর • Silver Pond', accent: '#38bdf8', spawn: { x: -78, z: -18, rotation: 2.86 } },
    { x: 112, z: -32, label: 'তিতাস খাল • Titas Canal', accent: '#22d3ee', spawn: { x: 98, z: -28, rotation: 0.28 } },
    { x: -16, z: -102, label: 'শীতল পুকুর • Cool Pond', accent: '#60a5fa', spawn: { x: -14, z: -88, rotation: 1.71 } }
]

export class IliasWaterNames
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-water-names'
        this.sprites = []

        this.buildSigns()

        if(this.game.scene)
            this.game.scene.add(this.group)
    }

    createLabelTexture(label, accent = '#38bdf8')
    {
        const canvas = document.createElement('canvas')
        canvas.width = 640
        canvas.height = 120
        const ctx = canvas.getContext('2d')

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Pill background
        const padX = 12
        const padY = 14
        const w = canvas.width - padX * 2
        const h = canvas.height - padY * 2
        const r = h / 2

        ctx.beginPath()
        ctx.moveTo(padX + r, padY)
        ctx.lineTo(padX + w - r, padY)
        ctx.quadraticCurveTo(padX + w, padY, padX + w, padY + r)
        ctx.lineTo(padX + w, padY + h - r)
        ctx.quadraticCurveTo(padX + w, padY + h, padX + w - r, padY + h)
        ctx.lineTo(padX + r, padY + h)
        ctx.quadraticCurveTo(padX, padY + h, padX, padY + h - r)
        ctx.lineTo(padX, padY + r)
        ctx.quadraticCurveTo(padX, padY, padX + r, padY)
        ctx.closePath()

        ctx.fillStyle = 'rgba(10, 18, 32, 0.84)'
        ctx.fill()

        ctx.lineWidth = 4
        ctx.strokeStyle = accent
        ctx.stroke()

        // Bilingual label text with auto-fit to prevent clipping inside the pill
        const maxTextWidth = w - r * 1.4
        let fontSize = 32
        ctx.font = `600 ${fontSize}px "Noto Sans Bengali", "Segoe UI", Arial, sans-serif`
        while(fontSize > 18 && ctx.measureText(label).width > maxTextWidth)
        {
            fontSize -= 2
            ctx.font = `600 ${fontSize}px "Noto Sans Bengali", "Segoe UI", Arial, sans-serif`
        }

        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#f8fafc'
        ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1, maxTextWidth)

        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.minFilter = THREE.LinearFilter
        texture.magFilter = THREE.LinearFilter
        texture.generateMipmaps = false
        return { texture, aspect: canvas.width / canvas.height }
    }

    buildSigns()
    {
        const waterY = this.game.water?.surfaceElevation ?? -0.3
        const signY = waterY + 1.2
        const spriteHeight = 1.6

        for(const body of WATER_BODIES)
        {
            const { texture, aspect } = this.createLabelTexture(body.label, body.accent)
            const material = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthWrite: false
            })

            const sprite = new THREE.Sprite(material)
            sprite.name = `water-name-${body.label}`
            sprite.position.set(body.x, signY, body.z)
            sprite.scale.set(spriteHeight * aspect, spriteHeight, 1)

            this.sprites.push(sprite)
            this.group.add(sprite)
        }
    }
}
