import * as THREE from 'three/webgpu'
import { Game } from './Game.js'
import { InteractivePoints } from './InteractivePoints.js'

export class IliasVideoProjector
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-video-projector'

        const base = this.game.respawns?.getByName?.('bowling')
        if(!base || !base.position)
            return

        const px = 34
        const py = 0
        const pz = 92

        const projector = new THREE.Group()
        projector.position.set(px, py, pz)
        projector.scale.setScalar(0.76)

        const frameMat = new THREE.MeshBasicMaterial({ color: 0x161422 })
        const neonMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 })

        // Two sturdy dark projector pillars
        for(const sx of [-5.8, 5.8])
        {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.55), frameMat)
            pillar.position.set(sx, 2.2, 0)
            projector.add(pillar)
        }

        // Backing frame & glowing pink/purple border (16:9 screen: 11.2 x 6.3)
        const back = new THREE.Mesh(new THREE.BoxGeometry(12.1, 7.1, 0.35), frameMat)
        back.position.set(0, 5.4, -0.22)
        projector.add(back)

        const borderTop = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.22, 0.42), neonMat)
        borderTop.position.set(0, 8.98, -0.22)
        projector.add(borderTop)

        const borderBot = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.22, 0.42), neonMat)
        borderBot.position.set(0, 1.82, -0.22)
        projector.add(borderBot)

        // Header banner
        const headerTex = this.createHeaderTexture('🎬 VIDEO EDITING', 'MD ILIAS HOSSAIN • Showreel')
        const header = new THREE.Mesh(
            new THREE.PlaneGeometry(7.0, 1.15),
            new THREE.MeshBasicMaterial({ map: headerTex, side: THREE.DoubleSide })
        )
        header.position.set(0, 9.75, 0)
        projector.add(header)

        // Make header and screen easy to see directly from the driving camera
        this.projector = projector
        this.riverProjectors = []
        this.game.ticker?.events?.on('tick', () =>
        {
            if(this.game.view?.camera)
            {
                const camPos = this.game.view.camera.position
                if(this.projector)
                {
                    const dx = camPos.x - this.projector.position.x
                    const dz = camPos.z - this.projector.position.z
                    this.projector.rotation.y = Math.atan2(dx, dz)
                }
                for(const riverProj of this.riverProjectors)
                {
                    const dx = camPos.x - riverProj.position.x
                    const dz = camPos.z - riverProj.position.z
                    riverProj.rotation.y = Math.atan2(dx, dz)
                }
            }
        }, 12)

        // Looping muted HTML5 video texture
        const video = document.createElement('video')
        video.src = '/videos/MD_Ilias_Hossain_Portfolio_Final_v4.mp4'
        video.loop = true
        video.muted = true
        video.playsInline = true
        video.autoplay = true
        video.crossOrigin = 'anonymous'
        video.play().catch(() => {})
        this.video = video

        const videoTex = new THREE.VideoTexture(video)
        videoTex.colorSpace = THREE.SRGBColorSpace
        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(11.2, 6.3),
            new THREE.MeshBasicMaterial({ map: videoTex, side: THREE.DoubleSide })
        )
        screen.position.set(0, 5.4, 0)
        projector.add(screen)

        this.group.add(projector)

        // Shared 0.55-scale glowing 16:9 river cinema projectors placed directly in the open water
        const riverConfigs = [
            {
                name: 'padma-river-cinema-projector',
                position: [25, 0, -108],
                title: '🎬 পদ্মা নদী • PADMA RIVER',
                subtitle: 'MD ILIAS HOSSAIN • Padma River Cinema',
                accent: '#38bdf8',
                subColor: '#bae6fd'
            },
            {
                name: 'blue-pond-cinema-projector',
                position: [46, 0, -68],
                title: '🎬 নীল পুকুর • BLUE POND',
                subtitle: 'MD ILIAS HOSSAIN • Blue Pond Cinema',
                accent: '#60a5fa',
                subColor: '#bfdbfe'
            },
            {
                name: 'meghna-river-cinema-projector',
                position: [112, 0, 0],
                title: '🎬 মেঘনা নদী • MEGHNA RIVER',
                subtitle: 'MD ILIAS HOSSAIN • Meghna River Cinema',
                accent: '#22d3ee',
                subColor: '#a5f3fc'
            },
            {
                name: 'jamuna-river-cinema-projector',
                position: [-98, 0, 25],
                title: '🎬 যমুনা নদী • JAMUNA RIVER',
                subtitle: 'MD ILIAS HOSSAIN • Jamuna River Cinema',
                accent: '#38bdf8',
                subColor: '#bae6fd'
            },
            {
                name: 'karnaphuli-canal-cinema-projector',
                position: [106, 0, 52],
                title: '🎬 কর্ণফুলী নদী • KARNAPHULI RIVER',
                subtitle: 'MD ILIAS HOSSAIN • Karnaphuli River Cinema',
                accent: '#2dd4bf',
                subColor: '#99f6e4'
            },
            {
                name: 'surma-lake-cinema-projector',
                position: [0, 0, 88],
                title: '🎬 সুরমা লেক • SURMA LAKE',
                subtitle: 'MD ILIAS HOSSAIN • Surma Lake Cinema',
                accent: '#60a5fa',
                subColor: '#bfdbfe'
            },
            {
                name: 'calm-pool-cinema-projector',
                position: [-88, 0, -82],
                title: '🎬 শান্ত পুকুর • CALM POOL',
                subtitle: 'MD ILIAS HOSSAIN • Calm Pool Cinema',
                accent: '#7dd3fc',
                subColor: '#e0f2fe'
            }
        ]

        for(const cfg of riverConfigs)
        {
            const riverProj = this.createRiverProjector(cfg, videoTex)
            this.riverProjectors.push(riverProj)
            this.group.add(riverProj)
        }
        this.padmaProjector = this.riverProjectors[0]

        if(this.game.scene)
            this.game.scene.add(this.group)

        // Native InteractivePoints diamond right beneath the projector to toggle Play/Mute sound
        if(this.game.interactivePoints)
        {
            const pointPos = new THREE.Vector3(px, py + 1.2, pz + 2.5)
            this.point = this.game.interactivePoints.create(
                pointPos,
                'Sound ON/OFF',
                InteractivePoints.ALIGN_RIGHT,
                InteractivePoints.STATE_CONCEALED,
                () =>
                {
                    if(this.video.paused)
                    {
                        this.video.play().catch(() => {})
                    }
                    else
                    {
                        this.video.muted = !this.video.muted
                    }
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.addItems(['interact'])
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.removeItems(['interact'])
                },
                () =>
                {
                    this.game.inputs.interactiveButtons.removeItems(['interact'])
                }
            )
        }
    }

    createRiverProjector({ name, position, title, subtitle, accent = '#38bdf8', subColor = '#bae6fd' }, videoTex)
    {
        const group = new THREE.Group()
        group.name = name
        group.position.set(position[0], position[1] + 2.2, position[2])
        group.scale.setScalar(0.55)

        const frameMat = new THREE.MeshBasicMaterial({ color: 0x0f172a })
        const neonMat = new THREE.MeshBasicMaterial({ color: accent })

        // Two sturdy dark projector pillars anchored down past the shoreline
        for(const sx of [-8.35, 8.35])
        {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 16.0, 0.75), frameMat)
            pillar.position.set(sx, 2.0, 0)
            group.add(pillar)
        }

        // Backing frame & full glowing neon border (16:9 screen: 16.0 x 9.0)
        const back = new THREE.Mesh(new THREE.BoxGeometry(17.1, 10.0, 0.42), frameMat)
        back.position.set(0, 7.6, -0.26)
        group.add(back)

        const borderTop = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.28, 0.5), neonMat)
        borderTop.position.set(0, 12.6, -0.26)
        group.add(borderTop)

        const borderBot = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.28, 0.5), neonMat)
        borderBot.position.set(0, 2.6, -0.26)
        group.add(borderBot)

        const borderLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 10.28, 0.5), neonMat)
        borderLeft.position.set(-8.55, 7.6, -0.26)
        group.add(borderLeft)

        const borderRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 10.28, 0.5), neonMat)
        borderRight.position.set(8.55, 7.6, -0.26)
        group.add(borderRight)

        // Header banner
        const headerTex = this.createHeaderTexture(title, subtitle, accent, subColor)
        const header = new THREE.Mesh(
            new THREE.PlaneGeometry(10.8, 1.65),
            new THREE.MeshBasicMaterial({ map: headerTex, side: THREE.DoubleSide })
        )
        header.position.set(0, 13.7, 0)
        group.add(header)

        // Full 16:9 screen with zero cropping or clipping (shares single videoTex)
        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(16.0, 9.0),
            new THREE.MeshBasicMaterial({ map: videoTex, side: THREE.DoubleSide })
        )
        screen.position.set(0, 7.6, 0)
        group.add(screen)

        return group
    }

    createHeaderTexture(line1, line2, borderColor = '#f472b6', subColor = '#f9a8d4')
    {
        const canvas = document.createElement('canvas')
        canvas.width = 640
        canvas.height = 112
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#141020'
        ctx.fillRect(0, 0, 640, 112)
        ctx.strokeStyle = borderColor
        ctx.lineWidth = 8
        ctx.strokeRect(4, 4, 632, 104)
        ctx.fillStyle = '#ffffff'
        ctx.font = '900 40px "Noto Sans Bengali", "Nunito", "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(line1, 320, 42, 600)
        ctx.fillStyle = subColor
        ctx.font = 'bold 24px "Noto Sans Bengali", "Nunito", "Segoe UI", sans-serif'
        ctx.fillText(line2, 320, 82, 600)
        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }
}
