import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class IliasRiverTunnels
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-river-tunnels'

        this.buildSlopingUnderwaterTunnel()

        if(this.game.scene)
            this.game.scene.add(this.group)
    }

    buildSlopingUnderwaterTunnel()
    {
        const waterY = this.game.water?.surfaceElevation ?? -0.3

        // Single long sloping glass-neon tunnel on the west side:
        // Entrance right by the roadside (z = -82, above water) -> slopes straight down into deep Padma River (z = -108)
        const length = 110
        const startZ = -82
        const endZ = -192
        const midZ = (startZ + endZ) / 2
        const startY = waterY + 0.1
        const endY = waterY - 12.0
        const midY = (startY + endY) / 2
        const slopeAngle = Math.atan2(startY - endY, length) // magnitude of slope angle

        const tunnel = new THREE.Group()
        tunnel.name = 'sloping-glass-neon-tunnel'
        tunnel.position.set(-20, midY, midZ)
        tunnel.rotation.x = -slopeAngle // negative X rotation tilts north (-Z) end down into water, keeps roadside (+Z) above water

        // Flat dark drivable deck
        const deck = new THREE.Mesh(
            new THREE.BoxGeometry(7.0, 0.24, length),
            new THREE.MeshBasicMaterial({ color: 0x111522 })
        )
        deck.position.y = 0
        tunnel.add(deck)

        // Glowing side lane stripes
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        for(const sx of [-3.1, 3.1])
        {
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, length - 0.2), stripeMat)
            stripe.position.set(sx, 0.02, 0)
            tunnel.add(stripe)
        }

        // Tapered translucent dark/black glass arch shell:
        // WIDE mouth at roadside (+Z, radius 4.6) -> tapers narrower into deep Padma River (-Z, radius 2.6)
        const rWide = 4.6
        const rNarrow = 2.6
        const shell = new THREE.Mesh(
            new THREE.CylinderGeometry(rWide, rNarrow, length, 24, 1, true, 0, Math.PI),
            new THREE.MeshBasicMaterial({
                color: 0x05070d,
                transparent: true,
                opacity: 0.72,
                side: THREE.DoubleSide
            })
        )
        shell.rotation.z = Math.PI / 2
        shell.rotation.y = Math.PI / 2
        shell.position.y = 0.05
        tunnel.add(shell)

        // Alternating blue/gold/purple glowing arch ribs matching the taper
        const ribCount = 25
        for(let i = 0; i < ribCount; i++)
        {
            const t = i / (ribCount - 1) // 0 = deep end (-Z), 1 = wide roadside entrance (+Z)
            const rz = -length / 2 + length * t
            const rr = rNarrow + (rWide - rNarrow) * t
            const color = i % 3 === 0 ? 0x38bdf8 : (i % 3 === 1 ? 0xfbbf24 : 0xa855f7)
            const rib = new THREE.Mesh(
                new THREE.TorusGeometry(rr + 0.05, 0.13, 8, 24, Math.PI),
                new THREE.MeshBasicMaterial({ color })
            )
            rib.position.set(0, 0.05, rz)
            tunnel.add(rib)
        }

        // Crisp glowing MD ILIAS HOSSAIN banner above the wide roadside entrance (local +Z end)
        const bannerTex = this.createBrandTexture('MD ILIAS HOSSAIN', 'Underwater Tunnel • 2026')
        const banner = new THREE.Mesh(
            new THREE.PlaneGeometry(5.6, 1.2),
            new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide })
        )
        banner.position.set(0, rWide + 0.75, length / 2)
        tunnel.add(banner)

        // Full-length looping VideoTexture inside the tunnel (from roadside entrance deep into Padma River)
        const video = document.createElement('video')
        video.src = '/videos/red_car_3d_tunnel_portfolio.mp4'
        video.loop = true
        video.muted = true
        video.playsInline = true
        video.autoplay = true
        video.crossOrigin = 'anonymous'
        video.play().catch(() => {})

        const maxAnisotropy = this.game.rendering?.renderer?.capabilities?.getMaxAnisotropy?.() ?? 16
        const videoTex = new THREE.VideoTexture(video)
        videoTex.colorSpace = THREE.SRGBColorSpace
        videoTex.minFilter = THREE.LinearFilter
        videoTex.magFilter = THREE.LinearFilter
        videoTex.generateMipmaps = false
        videoTex.anisotropy = maxAnisotropy
        videoTex.needsUpdate = true
        const videoMat = new THREE.MeshBasicMaterial({ map: videoTex, side: THREE.DoubleSide })

        const videoScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(6.4, length - 0.8),
            videoMat
        )
        videoScreen.rotation.x = -Math.PI / 2
        videoScreen.position.set(0, 0.16, 0)
        tunnel.add(videoScreen)

        // Vertical portal preview screen right at the roadside mouth
        const mouthScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(5.8, 3.0),
            videoMat
        )
        mouthScreen.position.set(0, 2.2, length / 2 - 0.4)
        tunnel.add(mouthScreen)

        this.group.add(tunnel)
    }

    createBrandTexture(line1, line2)
    {
        const canvas = document.createElement('canvas')
        canvas.width = 640
        canvas.height = 140
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#0f131f'
        ctx.fillRect(0, 0, 640, 140)
        ctx.strokeStyle = '#38bdf8'
        ctx.lineWidth = 10
        ctx.strokeRect(6, 6, 628, 128)
        ctx.fillStyle = '#ffffff'
        ctx.font = '900 46px "Nunito", "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(line1, 320, 54)
        ctx.fillStyle = '#22d3ee'
        ctx.font = 'bold 26px "Nunito", "Segoe UI", sans-serif'
        ctx.fillText(line2, 320, 102)
        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }
}
