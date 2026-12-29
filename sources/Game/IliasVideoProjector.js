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
        projector.scale.setScalar(0.72)

        const frameMat = new THREE.MeshBasicMaterial({ color: 0x161422 })
        const neonMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 })

        // Two sturdy dark projector pillars
        for(const sx of [-5.8, 5.8])
        {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.8, 0.55), frameMat)
            pillar.position.set(sx, 1.9, 0)
            projector.add(pillar)
        }

        // Backing frame & glowing pink/purple border (16:9 screen: 11.2 x 6.3)
        const back = new THREE.Mesh(new THREE.BoxGeometry(12.1, 7.1, 0.35), frameMat)
        back.position.set(0, 3.9, -0.22)
        projector.add(back)

        const borderTop = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.22, 0.42), neonMat)
        borderTop.position.set(0, 7.48, -0.22)
        projector.add(borderTop)

        const borderBot = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.22, 0.42), neonMat)
        borderBot.position.set(0, 0.32, -0.22)
        projector.add(borderBot)

        // Header banner
        const headerTex = this.createHeaderTexture('🎬 VIDEO EDITING', 'MD ILIAS HOSSAIN • Showreel')
        const header = new THREE.Mesh(
            new THREE.PlaneGeometry(7.0, 1.15),
            new THREE.MeshBasicMaterial({ map: headerTex, side: THREE.DoubleSide })
        )
        header.position.set(0, 8.25, 0)
        projector.add(header)

        // Make header and screen easy to see directly from the driving camera
        this.projector = projector
        this.riverProjectors = []
        this.controlButtons = []
        this.soundButtonsByVideo = new Map()
        this.raycaster = new THREE.Raycaster()
        this.pointer = new THREE.Vector2()
        this.modal = null
        this.activeModalRestore = null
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

        const maxAnisotropy = this.game.rendering?.renderer?.capabilities?.getMaxAnisotropy?.() ?? 16
        const videoTex = new THREE.VideoTexture(video)
        videoTex.colorSpace = THREE.SRGBColorSpace
        videoTex.minFilter = THREE.LinearFilter
        videoTex.magFilter = THREE.LinearFilter
        videoTex.generateMipmaps = false
        videoTex.anisotropy = maxAnisotropy
        videoTex.needsUpdate = true
        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(11.2, 6.3),
            new THREE.MeshBasicMaterial({ map: videoTex, side: THREE.DoubleSide })
        )
        screen.position.set(0, 3.9, 0)
        projector.add(screen)

        // Bottom-right Sound & Fullscreen 3D controls for the main projector
        this.addScreenControls(projector, {
            width: 11.2,
            height: 6.3,
            centerY: 3.9,
            video,
            title: '🎬 VIDEO EDITING — MD ILIAS HOSSAIN'
        })

        this.group.add(projector)

        // Shared 0.36-scale glowing 16:9 river cinema projectors placed directly in the open water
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
                position: [16, 0, 56],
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
            const riverProj = this.createRiverProjector(cfg, videoTex, video)
            this.riverProjectors.push(riverProj)
            this.group.add(riverProj)
        }
        this.padmaProjector = this.riverProjectors[0]

        // 5 dedicated compact ad projectors placed right beside each matching area (~8-9 units to a clear side)
        const areaAdConfigs = [
            { respawn: 'career',         overridePos: [15, 0, -59.5], offset: [11.0, 0, 2.0],  name: 'ad-ai-agents',       src: '/videos/01_ai_agents.mp4',       title: '🤖 AI AGENTS & AUTOMATION', subtitle: 'MD ILIAS HOSSAIN • Workflows & Bots', accent: '#818cf8', subColor: '#c7d2fe' },
            { respawn: 'projects',       overridePos: null,           offset: [11.5, 0, 0], name: 'ad-fullstack-web',   src: '/videos/02_fullstack_web.mp4',   title: '🌐 FULL-STACK WEB DEV',     subtitle: 'MD ILIAS HOSSAIN • Websites & Apps',  accent: '#38bdf8', subColor: '#bae6fd' },
            { respawn: 'bowling',        overridePos: null,           offset: [-9.5, 0, 0], name: 'ad-video-editing',   src: '/videos/03_video_editing.mp4',   title: '🎬 VIDEO EDITING',          subtitle: 'MD ILIAS HOSSAIN • Reels & Shorts',   accent: '#f472b6', subColor: '#fbcfe8' },
            { respawn: 'cookie',         overridePos: null,           offset: [-10.5, 0, 2.0], name: 'ad-meta-marketing',  src: '/videos/04_meta_marketing.mp4',  title: '📈 META MARKETING',         subtitle: 'MD ILIAS HOSSAIN • Ads & Growth',     accent: '#fbbf24', subColor: '#fde68a' },
            { respawn: 'behindTheScene', overridePos: null,           offset: [9.5, 0, 0],  name: 'ad-graphic-design',  src: '/videos/05_graphic_design.mp4',  title: '🎨 GRAPHIC DESIGN',         subtitle: 'MD ILIAS HOSSAIN • Branding & UI',    accent: '#e879f9', subColor: '#f5d0fe' },
        ]
        for(const ad of areaAdConfigs)
        {
            const ref = ad.overridePos
                ? { x: ad.overridePos[0], y: ad.overridePos[1], z: ad.overridePos[2] }
                : this.game.respawns?.getByName?.(ad.respawn)?.position
            if(!ref)
                continue

            const adVideo = document.createElement('video')
            adVideo.src = ad.src
            adVideo.loop = true
            adVideo.muted = true
            adVideo.playsInline = true
            adVideo.autoplay = true
            adVideo.crossOrigin = 'anonymous'
            adVideo.play().catch(() => {})

            const adTex = new THREE.VideoTexture(adVideo)
            adTex.colorSpace = THREE.SRGBColorSpace
            adTex.minFilter = THREE.LinearFilter
            adTex.magFilter = THREE.LinearFilter
            adTex.generateMipmaps = false
            adTex.anisotropy = maxAnisotropy
            adTex.needsUpdate = true

            const adProj = this.createRiverProjector({
                name: ad.name,
                position: [ref.x + ad.offset[0], (ref.y || 0) + ad.offset[1], ref.z + ad.offset[2]],
                title: ad.title,
                subtitle: ad.subtitle,
                accent: ad.accent,
                subColor: ad.subColor
            }, adTex, adVideo)
            this.riverProjectors.push(adProj)
            this.group.add(adProj)
        }

        if(this.game.scene)
            this.game.scene.add(this.group)

        this.bindControlEvents()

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
                        this.updateSoundButtons(this.video)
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

    createRiverProjector({ name, position, title, subtitle, accent = '#38bdf8', subColor = '#bae6fd' }, videoTex, video = null)
    {
        const group = new THREE.Group()
        group.name = name
        group.position.set(position[0], position[1], position[2])
        group.scale.setScalar(0.36)

        const frameMat = new THREE.MeshBasicMaterial({ color: 0x0f172a })
        const neonMat = new THREE.MeshBasicMaterial({ color: accent })

        // Two sturdy dark projector pillars anchored down past the shoreline
        for(const sx of [-8.35, 8.35])
        {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 11.0, 0.75), frameMat)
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

        if(video)
        {
            this.addScreenControls(group, {
                width: 16.0,
                height: 9.0,
                centerY: 7.6,
                video,
                title: `${title} — ${subtitle}`
            })
        }

        return group
    }

    addScreenControls(parentGroup, { width, height, centerY, video, title })
    {
        const btnSize = width * 0.072
        const gap = btnSize * 0.22
        const marginRight = width * 0.025
        const marginBottom = height * 0.045

        const y = centerY - height / 2 + marginBottom + btnSize / 2
        const fsX = width / 2 - marginRight - btnSize / 2
        const soundX = fsX - btnSize - gap

        // Sound toggle button (muted by default -> speaker with X)
        const soundTex = this.createControlTexture(video.muted ? 'muted' : 'unmuted')
        const soundBtn = new THREE.Mesh(
            new THREE.PlaneGeometry(btnSize, btnSize),
            new THREE.MeshBasicMaterial({ map: soundTex, transparent: true, side: THREE.DoubleSide })
        )
        soundBtn.position.set(soundX, y, 0.08)
        soundBtn.userData.isProjectorControl = true
        soundBtn.userData.onClick = () =>
        {
            video.muted = !video.muted
            video.play().catch(() => {})
            this.updateSoundButtons(video)
        }
        parentGroup.add(soundBtn)
        this.controlButtons.push(soundBtn)

        if(!this.soundButtonsByVideo.has(video))
            this.soundButtonsByVideo.set(video, [])
        this.soundButtonsByVideo.get(video).push(soundBtn)

        // Fullscreen / Expand button
        const fsTex = this.createControlTexture('fullscreen')
        const fsBtn = new THREE.Mesh(
            new THREE.PlaneGeometry(btnSize, btnSize),
            new THREE.MeshBasicMaterial({ map: fsTex, transparent: true, side: THREE.DoubleSide })
        )
        fsBtn.position.set(fsX, y, 0.08)
        fsBtn.userData.isProjectorControl = true
        fsBtn.userData.onClick = () =>
        {
            this.openFullscreenModal(video, title)
        }
        parentGroup.add(fsBtn)
        this.controlButtons.push(fsBtn)
    }

    updateSoundButtons(video)
    {
        const buttons = this.soundButtonsByVideo.get(video)
        if(!buttons)
            return

        const newTex = this.createControlTexture(video.muted ? 'muted' : 'unmuted')
        const oldMaps = new Set()
        for(const btn of buttons)
        {
            const oldMap = btn.material.map
            if(oldMap && oldMap !== newTex)
                oldMaps.add(oldMap)
            btn.material.map = newTex
            btn.material.needsUpdate = true
        }
        for(const oldMap of oldMaps)
            oldMap.dispose()
    }

    createControlTexture(mode)
    {
        const size = 128
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')

        // Rounded dark translucent background matching modern video players
        const r = 24
        ctx.fillStyle = 'rgba(10, 14, 24, 0.86)'
        ctx.beginPath()
        ctx.moveTo(r, 0)
        ctx.lineTo(size - r, 0)
        ctx.quadraticCurveTo(size, 0, size, r)
        ctx.lineTo(size, size - r)
        ctx.quadraticCurveTo(size, size, size - r, size)
        ctx.lineTo(r, size)
        ctx.quadraticCurveTo(0, size, 0, size - r)
        ctx.lineTo(0, r)
        ctx.quadraticCurveTo(0, 0, r, 0)
        ctx.closePath()
        ctx.fill()

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'
        ctx.lineWidth = 4
        ctx.stroke()

        ctx.strokeStyle = '#ffffff'
        ctx.fillStyle = '#ffffff'
        ctx.lineWidth = 8
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        if(mode === 'muted' || mode === 'unmuted')
        {
            // Speaker cone
            ctx.beginPath()
            ctx.moveTo(28, 49)
            ctx.lineTo(44, 49)
            ctx.lineTo(66, 31)
            ctx.lineTo(66, 97)
            ctx.lineTo(44, 79)
            ctx.lineTo(28, 79)
            ctx.closePath()
            ctx.fill()

            if(mode === 'unmuted')
            {
                // Sound waves
                ctx.beginPath()
                ctx.arc(68, 64, 18, -Math.PI * 0.34, Math.PI * 0.34)
                ctx.stroke()
                ctx.beginPath()
                ctx.arc(68, 64, 34, -Math.PI * 0.36, Math.PI * 0.36)
                ctx.stroke()
            }
            else
            {
                // Mute X
                ctx.strokeStyle = '#f87171'
                ctx.beginPath()
                ctx.moveTo(79, 49)
                ctx.lineTo(103, 79)
                ctx.moveTo(103, 49)
                ctx.lineTo(79, 79)
                ctx.stroke()
            }
        }
        else if(mode === 'fullscreen')
        {
            // 4 corner expand brackets
            const m = 30
            const l = 20
            // Top-left
            ctx.beginPath()
            ctx.moveTo(m, m + l)
            ctx.lineTo(m, m)
            ctx.lineTo(m + l, m)
            ctx.stroke()
            // Top-right
            ctx.beginPath()
            ctx.moveTo(size - m - l, m)
            ctx.lineTo(size - m, m)
            ctx.lineTo(size - m, m + l)
            ctx.stroke()
            // Bottom-left
            ctx.beginPath()
            ctx.moveTo(m, size - m - l)
            ctx.lineTo(m, size - m)
            ctx.lineTo(m + l, size - m)
            ctx.stroke()
            // Bottom-right
            ctx.beginPath()
            ctx.moveTo(size - m - l, size - m)
            ctx.lineTo(size - m, size - m)
            ctx.lineTo(size - m, size - m - l)
            ctx.stroke()
        }

        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    bindControlEvents()
    {
        const domElement = this.game.rendering?.renderer?.domElement || this.game.domElement
        if(!domElement || this._eventsBound)
            return
        this._eventsBound = true

        const getHit = (event) =>
        {
            const camera = this.game.view?.camera
            if(!camera || this.controlButtons.length === 0)
                return null

            const rect = domElement.getBoundingClientRect()
            this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
            this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

            this.raycaster.setFromCamera(this.pointer, camera)
            const hits = this.raycaster.intersectObjects(this.controlButtons, false)
            return hits.length > 0 ? hits[0].object : null
        }

        domElement.addEventListener('pointermove', (event) =>
        {
            if(this.modal)
                return
            const hit = getHit(event)
            domElement.style.cursor = hit ? 'pointer' : ''
        })

        domElement.addEventListener('pointerdown', (event) =>
        {
            if(this.modal || event.button !== 0)
                return
            const hit = getHit(event)
            if(hit && hit.userData.onClick)
            {
                event.stopPropagation()
                event.preventDefault()
                hit.userData.onClick()
            }
        }, true)
    }

    openFullscreenModal(sourceVideo, title)
    {
        if(this.modal)
            this.closeFullscreenModal()

        // Mute the 3D video while the modal is open to avoid double audio
        const wasMuted = sourceVideo.muted
        if(!wasMuted)
        {
            sourceVideo.muted = true
            this.updateSoundButtons(sourceVideo)
        }
        this.activeModalRestore = { sourceVideo, wasMuted }

        const overlay = document.createElement('div')
        overlay.style.cssText = [
            'position: fixed',
            'inset: 0',
            'z-index: 99999',
            'background: rgba(5, 8, 16, 0.94)',
            'display: flex',
            'flex-direction: column',
            'align-items: center',
            'justify-content: center',
            'padding: 20px',
            'box-sizing: border-box',
            'backdrop-filter: blur(8px)',
            'font-family: "Noto Sans Bengali", "Nunito", "Segoe UI", sans-serif'
        ].join(';')

        const box = document.createElement('div')
        box.style.cssText = [
            'width: min(96vw, 1280px)',
            'display: flex',
            'flex-direction: column',
            'gap: 12px'
        ].join(';')

        const header = document.createElement('div')
        header.style.cssText = [
            'display: flex',
            'align-items: center',
            'justify-content: space-between',
            'gap: 16px'
        ].join(';')

        const titleEl = document.createElement('div')
        titleEl.textContent = title || 'Video'
        titleEl.style.cssText = 'color: #f8fafc; font-size: 18px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'

        const closeBtn = document.createElement('button')
        closeBtn.type = 'button'
        closeBtn.textContent = '✕ Close (ESC)'
        closeBtn.style.cssText = [
            'background: #ef4444',
            'color: #ffffff',
            'border: none',
            'border-radius: 10px',
            'padding: 10px 18px',
            'font-size: 15px',
            'font-weight: 800',
            'cursor: pointer',
            'flex-shrink: 0',
            'box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4)'
        ].join(';')
        closeBtn.addEventListener('click', () => this.closeFullscreenModal())

        header.appendChild(titleEl)
        header.appendChild(closeBtn)

        const modalVideo = document.createElement('video')
        modalVideo.src = sourceVideo.currentSrc || sourceVideo.src
        modalVideo.controls = true
        modalVideo.autoplay = true
        modalVideo.playsInline = true
        modalVideo.loop = true
        modalVideo.muted = false
        modalVideo.style.cssText = [
            'width: 100%',
            'max-height: 82vh',
            'border-radius: 14px',
            'background: #000000',
            'border: 2px solid rgba(255, 255, 255, 0.16)',
            'box-shadow: 0 24px 64px rgba(0, 0, 0, 0.7)'
        ].join(';')

        modalVideo.addEventListener('loadedmetadata', () =>
        {
            if(Number.isFinite(sourceVideo.currentTime) && sourceVideo.currentTime > 0)
            {
                try
                {
                    modalVideo.currentTime = sourceVideo.currentTime
                }
                catch {}
            }
            modalVideo.play().catch(() => {})
        }, { once: true })

        box.appendChild(header)
        box.appendChild(modalVideo)
        overlay.appendChild(box)

        overlay.addEventListener('click', (event) =>
        {
            if(event.target === overlay)
                this.closeFullscreenModal()
        })

        this._onKeyDown = (event) =>
        {
            if(event.key === 'Escape')
                this.closeFullscreenModal()
        }
        window.addEventListener('keydown', this._onKeyDown)

        document.body.appendChild(overlay)
        this.modal = overlay
        this.modalVideo = modalVideo
        modalVideo.play().catch(() => {})
    }

    closeFullscreenModal()
    {
        if(this._onKeyDown)
        {
            window.removeEventListener('keydown', this._onKeyDown)
            this._onKeyDown = null
        }

        if(this.modalVideo)
        {
            this.modalVideo.pause()
            this.modalVideo.src = ''
            this.modalVideo = null
        }

        if(this.modal)
        {
            this.modal.remove()
            this.modal = null
        }

        if(this.activeModalRestore)
        {
            const { sourceVideo, wasMuted } = this.activeModalRestore
            if(!wasMuted)
            {
                sourceVideo.muted = false
                this.updateSoundButtons(sourceVideo)
            }
            this.activeModalRestore = null
        }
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
