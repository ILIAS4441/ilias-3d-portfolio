import * as THREE from 'three/webgpu'
import { Game } from '../../Game.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import gsap from 'gsap'
import projectsData from '../../../data/projects.js'
import { TextCanvas } from '../../TextCanvas.js'
import { add, color, float, Fn, If, luminance, mix, mul, normalWorld, positionGeometry, sin, step, texture, uniform, uv, vec3, vec4 } from 'three/tsl'
import { Inputs } from '../../Inputs/Inputs.js'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'
import { Area } from './Area.js'

export class ProjectsArea extends Area
{
    static DIRECTION_PREVIOUS = 1
    static DIRECTION_NEXT = 2
    static STATE_OPEN = 3
    static STATE_OPENING = 4
    static STATE_CLOSED = 5
    static STATE_CLOSING = 6

    constructor(model)
    {
        super(model)

        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: '🔨 Projects',
                expanded: false,
            })
        }
        
        this.state = ProjectsArea.STATE_CLOSED

        this.setSounds()
        this.setInteractivePoint()
        this.setInputs()
        this.setCinematic()
        this.setShadeMix()
        this.setTexts()
        this.setHover()
        this.setNavigation()
        this.setImages()
        this.setPagination()
        this.setAttributes()
        this.setAdjacents()
        this.setTitle()
        this.setUrl()
        this.setDistinctions()
        this.setBlackBoard()
        this.setOven()
        this.setGrinder()
        this.setAnvil()
        this.setAchievement()

        this.changeProject(0, ProjectsArea.DIRECTION_NEXT, false, true)

        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel.addButton({ title: 'open', label: 'open' }).on('click', () => { this.open() })
            this.debugPanel.addButton({ title: 'close', label: 'close' }).on('click', () => { this.close() })
        }
    }

    setSounds()
    {
        this.sounds = {}
        this.sounds.anvil = this.game.audio.register({
            path: 'sounds/anvil/METLImpt_Anvil Single Hammer Strike Hammers_GENHD1-01372.mp3',
            autoplay: false,
            loop: false,
            volume: 0.5,
            antiSpam: 0.1,
            positions: this.references.items.get('anvil')[0].position,
            distanceFade: 18,
            onPlay: (item) =>
            {
                item.volume = 0.1 + Math.random() * 0.1
                item.rate = 1 + Math.random() * 0.02
            }
        })
    }

    setInteractivePoint()
    {
        this.interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('interactivePoint')[0].position,
            'Projects',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.open()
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

    setInputs()
    {
        // this.game.inputs.events.on('backward', () =>
        // {
        //     this.close()
        // })

        this.game.inputs.events.on('left', (action) =>
        {
            if(action.active)
                this.previous()
        })

        this.game.inputs.events.on('right', (action) =>
        {
            if(action.active)
                this.next()
        })

        this.game.inputs.events.on('forward', (action) =>
        {
            if(action.active && !action.activeKeys.has('Gamepad.r2'))
                this.previous()
        })

        this.game.inputs.events.on('backward', (action) =>
        {
            if(action.active && !action.activeKeys.has('Gamepad.l2'))
                this.next()
        })

        this.game.inputs.events.on('interact', (action) =>
        {
            if(!action.active && this.state === ProjectsArea.STATE_OPEN)
            {
                this.url.open()
            }
        })

        this.game.inputs.interactiveButtons.events.on('previous', () =>
        {
            if(this.state === ProjectsArea.STATE_OPEN)
                this.previous()
        })

        this.game.inputs.interactiveButtons.events.on('next', () =>
        {
            if(this.state === ProjectsArea.STATE_OPEN)
                this.next()
        })

        this.game.inputs.interactiveButtons.events.on('open', () =>
        {
            if(this.state === ProjectsArea.STATE_OPEN)
                this.url.open()
        })

        this.game.inputs.interactiveButtons.events.on('close', () =>
        {
            if(this.state === ProjectsArea.STATE_OPEN)
                this.close()
        })
    }

    setCinematic()
    {
        this.cinematic = {}
        
        this.cinematic.position = new THREE.Vector3()
        this.cinematic.positionOffset = new THREE.Vector3(4.65, 4, 4.85)
        
        this.cinematic.target = new THREE.Vector3()
        this.cinematic.targetOffset = new THREE.Vector3(-3.0, 1.60, -4.60)

        const applyPositionAndTarget = () =>
        {
            const flatPosition = this.references.items.get('interactivePoint')[0].position.clone()
            flatPosition.y = 0
            this.cinematic.position.copy(flatPosition).add(this.cinematic.positionOffset)
            this.cinematic.target.copy(flatPosition).add(this.cinematic.targetOffset)
        }
        applyPositionAndTarget()

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.debugPanel.addFolder({
                title: 'cinematic',
                expanded: false,
            })
            debugPanel.addBinding(this.cinematic.positionOffset, 'x', { label: 'positionX', min: - 10, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
            debugPanel.addBinding(this.cinematic.positionOffset, 'y', { label: 'positionY', min: 0, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
            debugPanel.addBinding(this.cinematic.positionOffset, 'z', { label: 'positionZ', min: - 10, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
            debugPanel.addBinding(this.cinematic.targetOffset, 'x', { label: 'targetX', min: - 10, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
            debugPanel.addBinding(this.cinematic.targetOffset, 'y', { label: 'targetY', min: 0, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
            debugPanel.addBinding(this.cinematic.targetOffset, 'z', { label: 'targetZ', min: - 10, max: 10, step: 0.05 }).on('change', applyPositionAndTarget)
        }
    }

    setShadeMix()
    {
        this.shadeMix = {}

        this.shadeMix.images = {}
        this.shadeMix.images.min = 0.1
        this.shadeMix.images.max = 0.65
        this.shadeMix.images.mixUniform = uniform(this.shadeMix.images.min)

        this.shadeMix.texts = {}
        this.shadeMix.texts.min = 0.1
        this.shadeMix.texts.max = 0.3
        this.shadeMix.texts.mixUniform = uniform(this.shadeMix.texts.min)

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.debugPanel.addFolder({
                title: 'Shader mix',
                expanded: true,
            })

            const debugUpdate = () =>
            {
                if(this.state === ProjectsArea.STATE_OPEN || this.state === ProjectsArea.STATE_OPENING)
                {
                    this.shadeMix.images.mixUniform.value = this.shadeMix.images.max
                    this.shadeMix.texts.mixUniform.value = this.shadeMix.texts.max
                }
                else
                {
                    this.shadeMix.images.mixUniform.value = this.shadeMix.images.min
                    this.shadeMix.texts.mixUniform.value = this.shadeMix.texts.min
                }
            }
            
            debugPanel.addBinding(this.shadeMix.images, 'min', { label: 'imagesMin', min: 0, max: 1, step: 0.001 }).on('change', debugUpdate)
            debugPanel.addBinding(this.shadeMix.images, 'max', { label: 'imagesMax', min: 0, max: 1, step: 0.001 }).on('change', debugUpdate)
            debugPanel.addBinding(this.shadeMix.texts, 'min', { label: 'textsMin', min: 0, max: 1, step: 0.001 }).on('change', debugUpdate)
            debugPanel.addBinding(this.shadeMix.texts, 'max', { label: 'textsMax', min: 0, max: 1, step: 0.001 }).on('change', debugUpdate)
        }
    }

    setTexts()
    {
        this.texts = {}
        
        this.texts.density = 200
        this.texts.fontFamily = 'Amatic SC'
        this.texts.fontWeight = 700
        this.texts.fontSizeMultiplier = 1
        this.texts.baseColor = color('#ffffff')

        this.texts.createMaterialOnMesh = (mesh, textTexture) =>
        {
            const material = new MeshDefaultMaterial({
                hasWater: false,
                alphaNode: texture(textTexture).r,
                transparent: true
            })
            
            const baseOutput = material.outputNode
            
            material.outputNode = Fn(() =>
            {
                return vec4(
                    mix(
                        baseOutput.rgb,
                        this.texts.baseColor,
                        this.shadeMix.texts.mixUniform
                    ),
                    baseOutput.a
                )
            })()

            // Mesh
            mesh.castShadow = false
            mesh.receiveShadow = false
            mesh.material = material
        }
    }

    setHover()
    {
        this.hover = {}
        this.hover.baseColor = color('#ffffff')

        // Default
        this.hover.inactiveMaterial = new MeshDefaultMaterial({
            colorNode: this.hover.baseColor,
            hasWater: false
        })
        
        const baseOutput = this.hover.inactiveMaterial.outputNode
        
        this.hover.inactiveMaterial.outputNode = Fn(() =>
        {
            return vec4(
                mix(
                    baseOutput.rgb,
                    this.texts.baseColor,
                    this.shadeMix.texts.mixUniform
                ),
                1
            )
        })()

        // Active
        this.hover.activeMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true })
        this.hover.activeMaterial.outputNode = vec4(this.hover.baseColor.mul(1.5), float(1))
    }

    setNavigation()
    {
        this.navigation = {}
        this.navigation.index = 0
        this.navigation.current = null
        this.navigation.next = null
        this.navigation.previous = null
    }

    setImages()
    {
        this.images = {}
        this.images.initiated = false
        this.images.width = 1280
        this.images.height = 720
        this.images.index = 0
        this.images.direction = ProjectsArea.DIRECTION_NEXT
        this.images.resources = new Map()
        this.images.loadProgress = uniform(1)
        this.images.animationProgress = uniform(0)
        this.images.animationDirection = uniform(0)

        // Mesh
        this.images.mesh = this.references.items.get('images')[0]
        this.images.mesh.receiveShadow = true
        this.images.mesh.castShadow = false
        this.images.mesh.visible = false // Wait for first draw to display

        // Helper: rounded rectangle path
        this.images.roundRect = (ctx, x, y, w, h, r) =>
        {
            ctx.beginPath()
            ctx.moveTo(x + r, y)
            ctx.lineTo(x + w - r, y)
            ctx.quadraticCurveTo(x + w, y, x + w, y + r)
            ctx.lineTo(x + w, y + h - r)
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
            ctx.lineTo(x + r, y + h)
            ctx.quadraticCurveTo(x, y + h, x, y + h - r)
            ctx.lineTo(x, y + r)
            ctx.quadraticCurveTo(x, y, x + r, y)
            ctx.closePath()
        }

        // Helper: draw tech stack badge pills centered or left-aligned
        this.images.drawBadges = (ctx, items, x, y, accent, align = 'left') =>
        {
            ctx.font = 'bold 20px "Segoe UI", system-ui, -apple-system, sans-serif'
            const padX = 20
            const gap = 14
            const h = 42
            const widths = items.map(text => ctx.measureText(text).width + padX * 2)
            const totalW = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1)
            let curX = align === 'center' ? x - totalW / 2 : x

            items.forEach((text, idx) =>
            {
                const w = widths[idx]
                this.images.roundRect(ctx, curX, y, w, h, 21)
                ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
                ctx.fill()
                ctx.lineWidth = 2
                ctx.strokeStyle = accent
                ctx.stroke()

                ctx.fillStyle = '#f8fafc'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(text, curX + w / 2, y + h / 2 + 1)
                curX += w + gap
            })
        }

        // Generate a custom dark-themed Mind Map / Frontend Preview canvas for a project slide
        this.images.createProjectCardCanvas = (project, slideIndex) =>
        {
            const w = this.images.width
            const h = this.images.height
            const canvas = document.createElement('canvas')
            canvas.width = w
            canvas.height = h
            const ctx = canvas.getContext('2d')

            const accent = project.accent || '#38bdf8'
            const category = project.category || project.attributes?.role || 'Software Project'
            const displayUrl = project.displayUrl || (project.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '')
            const techStack = project.techStack || [ project.attributes?.with || 'Web' ]
            const features = project.mindMap || [ 'Core UI', 'Architecture', 'Workflow', 'Deployment' ]
            const slideLabels = [ 'PROJECT MIND MAP', 'FRONTEND PREVIEW', 'TECH ARCHITECTURE' ]
            const slideLabel = slideLabels[slideIndex % slideLabels.length]

            // Background gradient
            const bgGrad = ctx.createLinearGradient(0, 0, w, h)
            bgGrad.addColorStop(0, '#090d16')
            bgGrad.addColorStop(0.55, '#0f172a')
            bgGrad.addColorStop(1, '#090d16')
            ctx.fillStyle = bgGrad
            ctx.fillRect(0, 0, w, h)

            // Ambient accent glow
            const glowGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.45, w * 0.55)
            glowGrad.addColorStop(0, `${accent}2e`)
            glowGrad.addColorStop(0.6, `${accent}0d`)
            glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
            ctx.fillStyle = glowGrad
            ctx.fillRect(0, 0, w, h)

            // Subtle dot grid
            ctx.fillStyle = 'rgba(148, 163, 184, 0.14)'
            for(let gx = 40; gx < w; gx += 40)
            {
                for(let gy = 40; gy < h; gy += 40)
                {
                    ctx.fillRect(gx, gy, 2, 2)
                }
            }

            // Outer frame border
            this.images.roundRect(ctx, 20, 20, w - 40, h - 40, 28)
            ctx.lineWidth = 2.5
            ctx.strokeStyle = `${accent}66`
            ctx.stroke()

            // Top bar
            ctx.fillStyle = `${accent}22`
            this.images.roundRect(ctx, 48, 46, 250, 40, 20)
            ctx.fill()
            ctx.lineWidth = 1.5
            ctx.strokeStyle = accent
            ctx.stroke()
            ctx.fillStyle = accent
            ctx.font = 'bold 17px "Segoe UI", system-ui, -apple-system, sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(slideLabel, 48 + 125, 67)

            // URL pill (top right)
            ctx.font = '600 18px "Segoe UI", system-ui, -apple-system, sans-serif'
            const urlW = Math.min(460, ctx.measureText(displayUrl).width + 44)
            this.images.roundRect(ctx, w - 48 - urlW, 46, urlW, 40, 20)
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
            ctx.fill()
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
            ctx.stroke()
            ctx.fillStyle = '#cbd5e1'
            ctx.textAlign = 'center'
            ctx.fillText(displayUrl, w - 48 - urlW / 2, 67, urlW - 24)

            if(slideIndex === 0)
            {
                // --- SLIDE 0: PROJECT MIND MAP ---
                const cx = w / 2
                const cy = h * 0.49
                const nodePositions = [
                    { x: 245, y: 235 },
                    { x: w - 245, y: 235 },
                    { x: 245, y: 475 },
                    { x: w - 245, y: 475 },
                ]

                // Curved connector lines
                nodePositions.forEach((pos) =>
                {
                    ctx.beginPath()
                    ctx.moveTo(cx, cy)
                    const midX = (cx + pos.x) / 2
                    ctx.bezierCurveTo(midX, cy, midX, pos.y, pos.x, pos.y)
                    ctx.lineWidth = 3.5
                    ctx.strokeStyle = `${accent}99`
                    ctx.stroke()

                    // Endpoint dot
                    ctx.beginPath()
                    ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2)
                    ctx.fillStyle = accent
                    ctx.fill()
                })

                // Feature branch nodes
                features.slice(0, 4).forEach((feat, idx) =>
                {
                    const pos = nodePositions[idx]
                    const nw = 280
                    const nh = 96
                    const nx = pos.x - nw / 2
                    const ny = pos.y - nh / 2

                    this.images.roundRect(ctx, nx, ny, nw, nh, 18)
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)'
                    ctx.fill()
                    ctx.lineWidth = 2
                    ctx.strokeStyle = `${accent}aa`
                    ctx.stroke()

                    // Node index tag
                    ctx.fillStyle = accent
                    ctx.font = 'bold 16px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.textAlign = 'center'
                    ctx.textBaseline = 'middle'
                    ctx.fillText(`0${idx + 1}  •  MODULE`, pos.x, ny + 30)

                    // Node title
                    ctx.fillStyle = '#f8fafc'
                    ctx.font = 'bold 26px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.fillText(feat, pos.x, ny + 62, nw - 28)
                })

                // Central Project Hub
                const hubW = 390
                const hubH = 160
                this.images.roundRect(ctx, cx - hubW / 2, cy - hubH / 2, hubW, hubH, 26)
                ctx.fillStyle = '#111827'
                ctx.fill()
                ctx.lineWidth = 4
                ctx.strokeStyle = accent
                ctx.stroke()

                ctx.fillStyle = accent
                ctx.font = 'bold 18px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.textAlign = 'center'
                ctx.fillText(category.toUpperCase(), cx, cy - 36)

                ctx.fillStyle = '#ffffff'
                ctx.font = 'bold 42px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.fillText(project.title, cx, cy + 12, hubW - 36)

                ctx.fillStyle = '#94a3b8'
                ctx.font = '600 18px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.fillText(project.attributes?.role || 'Developer', cx, cy + 52)
            }
            else if(slideIndex === 1)
            {
                // --- SLIDE 1: FRONTEND PREVIEW MOCKUP ---
                const bx = 90
                const by = 112
                const bw = w - 180
                const bh = 490

                // Browser shell
                this.images.roundRect(ctx, bx, by, bw, bh, 22)
                ctx.fillStyle = 'rgba(15, 23, 42, 0.96)'
                ctx.fill()
                ctx.lineWidth = 2
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
                ctx.stroke()

                // Window chrome bar
                this.images.roundRect(ctx, bx, by, bw, 52, 22)
                ctx.fillStyle = '#1e293b'
                ctx.fill()
                ctx.fillRect(bx, by + 30, bw, 22)

                // Traffic lights
                [ '#ef4444', '#f59e0b', '#22c55e' ].forEach((dotColor, i) =>
                {
                    ctx.beginPath()
                    ctx.arc(bx + 32 + i * 24, by + 26, 7, 0, Math.PI * 2)
                    ctx.fillStyle = dotColor
                    ctx.fill()
                })

                // Address bar inside browser
                this.images.roundRect(ctx, bx + 130, by + 11, bw - 260, 30, 15)
                ctx.fillStyle = '#0f172a'
                ctx.fill()
                ctx.fillStyle = '#94a3b8'
                ctx.font = '500 16px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(displayUrl, bx + bw / 2, by + 27)

                // Hero section inside mockup
                ctx.fillStyle = accent
                ctx.font = 'bold 19px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.textAlign = 'left'
                ctx.fillText(category.toUpperCase(), bx + 54, by + 110)

                ctx.fillStyle = '#ffffff'
                ctx.font = 'bold 54px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.fillText(project.title, bx + 54, by + 168)

                ctx.fillStyle = '#94a3b8'
                ctx.font = '500 22px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.fillText(`Built by ${project.attributes?.role || 'Developer'}  •  ${techStack.join(' · ')}`, bx + 54, by + 216)

                // Accent CTA button
                this.images.roundRect(ctx, bx + 54, by + 252, 230, 48, 12)
                ctx.fillStyle = accent
                ctx.fill()
                ctx.fillStyle = '#090d16'
                ctx.font = 'bold 20px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.textAlign = 'center'
                ctx.fillText('EXPLORE PROJECT →', bx + 54 + 115, by + 277)

                // 3 Preview feature cards inside browser
                const cardW = (bw - 108 - 40) / 3
                const cardY = by + 332
                features.slice(0, 3).forEach((feat, idx) =>
                {
                    const cardX = bx + 54 + idx * (cardW + 20)
                    this.images.roundRect(ctx, cardX, cardY, cardW, 120, 14)
                    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)'
                    ctx.fill()
                    ctx.lineWidth = 1.5
                    ctx.strokeStyle = `${accent}66`
                    ctx.stroke()

                    ctx.fillStyle = accent
                    ctx.font = 'bold 16px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.textAlign = 'left'
                    ctx.fillText(`FEATURE 0${idx + 1}`, cardX + 20, cardY + 34)

                    ctx.fillStyle = '#f8fafc'
                    ctx.font = 'bold 24px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.fillText(feat, cardX + 20, cardY + 76, cardW - 40)
                })
            }
            else
            {
                // --- SLIDE 2: TECH ARCHITECTURE ---
                ctx.fillStyle = '#ffffff'
                ctx.font = 'bold 46px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.fillText(project.title, w / 2, 148)

                ctx.fillStyle = accent
                ctx.font = 'bold 22px "Segoe UI", system-ui, -apple-system, sans-serif'
                ctx.fillText(`${category}  •  ${project.attributes?.role || 'Developer'}`, w / 2, 194)

                const layers = [
                    { title: 'INTERFACE & UX', desc: features[0] || 'Responsive UI', tech: techStack[0] || 'Frontend' },
                    { title: 'CORE & WORKFLOW', desc: features[1] || 'App Logic', tech: techStack[1] || 'Engine' },
                    { title: 'BUILD & DEPLOY', desc: features[2] || 'Production', tech: techStack[2] || 'Cloud' },
                ]
                const lw = 310
                const lh = 260
                const gap = 58
                const startX = (w - (lw * 3 + gap * 2)) / 2
                const ly = 262

                layers.forEach((layer, idx) =>
                {
                    const lx = startX + idx * (lw + gap)
                    this.images.roundRect(ctx, lx, ly, lw, lh, 22)
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)'
                    ctx.fill()
                    ctx.lineWidth = 2.5
                    ctx.strokeStyle = `${accent}bb`
                    ctx.stroke()

                    ctx.fillStyle = accent
                    ctx.font = 'bold 17px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.textAlign = 'center'
                    ctx.fillText(`LAYER 0${idx + 1}`, lx + lw / 2, ly + 46)

                    ctx.fillStyle = '#f8fafc'
                    ctx.font = 'bold 25px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.fillText(layer.title, lx + lw / 2, ly + 98)

                    ctx.fillStyle = '#cbd5e1'
                    ctx.font = '500 22px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.fillText(layer.desc, lx + lw / 2, ly + 150)

                    // Tech pill inside layer
                    this.images.roundRect(ctx, lx + 55, ly + 188, lw - 110, 42, 21)
                    ctx.fillStyle = `${accent}22`
                    ctx.fill()
                    ctx.strokeStyle = accent
                    ctx.stroke()
                    ctx.fillStyle = '#ffffff'
                    ctx.font = 'bold 19px "Segoe UI", system-ui, -apple-system, sans-serif'
                    ctx.fillText(layer.tech, lx + lw / 2, ly + 210)

                    // Arrow to next layer
                    if(idx < 2)
                    {
                        const ax = lx + lw + 12
                        const ay = ly + lh / 2
                        ctx.fillStyle = accent
                        ctx.font = 'bold 34px "Segoe UI", system-ui, -apple-system, sans-serif'
                        ctx.fillText('→', ax + (gap - 24) / 2, ay)
                    }
                })
            }

            // Bottom tech stack badges
            this.images.drawBadges(ctx, techStack, w / 2, h - 94, accent, 'center')

            return canvas
        }

        // Finishing initiating and use first generated canvas as default resource
        this.images.init = (key) =>
        {
            this.images.initiated = true
            this.images.mesh.visible = true

            const resource = this.images.getResourceAndLoad(key)

            this.images.canvasOld = document.createElement('canvas')
            this.images.canvasOld.width = this.images.width
            this.images.canvasOld.height = this.images.height
            this.images.ctxOld = this.images.canvasOld.getContext('2d')
            this.images.ctxOld.drawImage(resource.canvas, 0, 0)

            this.images.canvasNew = document.createElement('canvas')
            this.images.canvasNew.width = this.images.width
            this.images.canvasNew.height = this.images.height
            this.images.ctxNew = this.images.canvasNew.getContext('2d')
            this.images.ctxNew.drawImage(resource.canvas, 0, 0)

            const setupTexture = (canvas) =>
            {
                const tex = new THREE.CanvasTexture(canvas)
                tex.colorSpace = THREE.SRGBColorSpace
                tex.flipY = false
                tex.magFilter = THREE.LinearFilter
                tex.minFilter = THREE.LinearFilter
                tex.generateMipmaps = false
                tex.needsUpdate = true
                return tex
            }

            this.images.textureOld = setupTexture(this.images.canvasOld)
            this.images.textureNew = setupTexture(this.images.canvasNew)

            // Color node
            const colorNode = Fn(() =>
            {
                const uvOld = uv().toVar()
                const uvNew = uv().toVar()

                // Parallax (add an offset according to progress)
                uvNew.x.addAssign(this.images.animationProgress.oneMinus().mul(-0.25).mul(this.images.animationDirection))
                uvOld.x.addAssign(this.images.animationProgress.mul(0.25).mul(this.images.animationDirection))

                // Textures
                const textureOldColor = texture(this.images.textureOld, uvOld).rgb
                const textureNewColor = texture(this.images.textureNew, uvNew).rgb

                // Load mix
                textureNewColor.assign(mix(color('#333333'), textureNewColor, this.images.loadProgress))

                // Reveal
                const reveal = uv().x.toVar()
                If(this.images.animationDirection.greaterThan(0), () =>
                {
                    reveal.assign(reveal.oneMinus())
                })
                const threshold = step(this.images.animationProgress, reveal)

                const textureColor = mix(textureNewColor, textureOldColor, threshold)
                return textureColor

            })()
            
            // Material
            this.images.material = new MeshDefaultMaterial({
                colorNode: colorNode,
                hasWater: false
            })

            const baseOutput = this.images.material.outputNode
            
            this.images.material.outputNode = Fn(() =>
            {
                return vec4(
                    mix(
                        baseOutput.rgb,
                        colorNode,
                        this.shadeMix.images.mixUniform
                    ),
                    baseOutput.a
                )
            })()
            
            this.images.mesh.material = this.images.material
        }

        // Get resource and generate canvas card synchronously
        this.images.getResourceAndLoad = (key) =>
        {
            let resource = this.images.resources.get(key)

            if(!resource)
            {
                let matchedProject = this.navigation.current || projectsData[0]
                let slideIndex = this.images.index || 0

                for(const project of projectsData)
                {
                    const idx = project.images.indexOf(key)
                    if(idx !== -1)
                    {
                        matchedProject = project
                        slideIndex = idx
                        break
                    }
                }

                const canvas = this.images.createProjectCardCanvas(matchedProject, slideIndex)
                resource = {
                    canvas,
                    loaded: true
                }
                this.images.resources.set(key, resource)
            }

            return resource
        }

        // Update
        this.images.update = (direction) =>
        {
            this.images.direction = direction

            const key = this.navigation.current.images[this.images.index]
            const resource = this.images.getResourceAndLoad(key)

            this.images.loadProgress.value = 1

            if(!this.images.initiated)
            {
                this.images.init(key)
            }
            else
            {
                this.images.ctxOld.clearRect(0, 0, this.images.width, this.images.height)
                this.images.ctxOld.drawImage(this.images.canvasNew, 0, 0)
                this.images.textureOld.needsUpdate = true

                this.images.ctxNew.clearRect(0, 0, this.images.width, this.images.height)
                this.images.ctxNew.drawImage(resource.canvas, 0, 0)
                this.images.textureNew.needsUpdate = true
            }

            // Animate right away
            gsap.fromTo(this.images.animationProgress, { value: 0 }, { value: 1, duration: 1, ease: 'power2.inOut', overwrite: true })
            this.images.animationDirection.value = direction === ProjectsArea.DIRECTION_NEXT ? 1 : -1
        }
    }

    setPagination()
    {
        this.pagination = {}
        this.pagination.inter = 0.2
        this.pagination.group = this.references.items.get('pagination')[0].children[0]
        this.pagination.items = []

        // List
        let i = 0
        const intersectPagination = this.references.items.get('intersectPagination')

        for(const child of this.pagination.group.children)
        {
            if(child instanceof THREE.Mesh)
            {
                const item = {}
                
                item.index = i
                item.visible = false
                
                // Mesh
                item.mesh = child
                item.mesh.position.x = this.pagination.inter * i    
                item.mesh.visible = false
                item.mesh.material = this.hover.inactiveMaterial

                // Intersect
                item.intersectReference = intersectPagination[i]

                item.intersect = this.game.rayCursor.addIntersect({
                    active: false,
                    shape: new THREE.Sphere(new THREE.Vector3(), item.intersectReference.scale.x),
                    onClick: () =>
                    {
                        this.changeImage(item.index)
                    },
                    onEnter: () =>
                    {
                        item.mesh.material = this.hover.activeMaterial
                    },
                    onLeave: () =>
                    {
                        item.mesh.material = this.hover.inactiveMaterial
                    }
                }),
                item.intersectReference.getWorldPosition(item.intersect.shape.center)

                this.pagination.items.push(item)

                i++
            }
        }


        // Adjacents
        const intersectPrevious = this.references.items.get('intersectPreviousImage')[0]
        const intersectPreviousPosition = new THREE.Vector3()
        intersectPrevious.getWorldPosition(intersectPreviousPosition)
        const arrowPrevious = this.references.items.get('arrowPreviousImage')[0]
        arrowPrevious.material = this.hover.inactiveMaterial
 
        this.pagination.previousIntersect = this.game.rayCursor.addIntersect({
            active: false,
            shape: new THREE.Sphere(intersectPreviousPosition, intersectPrevious.scale.x),
            onClick: () =>
            {
                this.previous()
            },
            onEnter: () =>
            {
                arrowPrevious.material = this.hover.activeMaterial
            },
            onLeave: () =>
            {
                arrowPrevious.material = this.hover.inactiveMaterial
            }
        })

        const intersectNext = this.references.items.get('intersectNextImage')[0]
        const intersectNextPosition = new THREE.Vector3()
        intersectNext.getWorldPosition(intersectNextPosition)
        const arrowNext = this.references.items.get('arrowNextImage')[0]
        arrowNext.material = this.hover.inactiveMaterial
        this.pagination.nextIntersect = this.game.rayCursor.addIntersect({
            active: false,
            shape: new THREE.Sphere(intersectNextPosition, intersectNext.scale.x),
            onClick: () =>
            {
                this.next()
            },
            onEnter: () =>
            {
                arrowNext.material = this.hover.activeMaterial
            },
            onLeave: () =>
            {
                arrowNext.material = this.hover.inactiveMaterial
            }
        })

        // Update
        this.pagination.update = () =>
        {
            let i = 0
            for(const item of this.pagination.items)
            {
                if(i <= this.navigation.current.images.length - 1)
                {
                    if(!item.visible)
                    {
                        gsap.to(item.mesh.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'power1.inOut', overwrite: true })
                        item.mesh.visible = true
                        item.visible = true
                        item.intersect.active = this.state === ProjectsArea.STATE_OPENING || this.state === ProjectsArea.STATE_OPEN
                    }
                }
                else
                {
                    if(item.visible)
                    {
                        gsap.to(item.mesh.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'power1.inOut', overwrite: true, onComplete: () =>
                        {
                            item.mesh.visible = false
                        } })
                        item.visible = false
                        item.intersect.active = false
                    }
                }

                item.mesh.rotation.z = this.images.index === i ? 0 : Math.PI

                i++
            }

            const offset = - (this.navigation.current.images.length - 1) * this.pagination.inter / 2
            gsap.to(this.pagination.group.position, { x: offset, duration: 0.5, ease: 'power1.inOut', overwrite: true, onComplete: () =>
            {
                for(const item of this.pagination.items)
                    item.intersectReference.getWorldPosition(item.intersect.shape.center)
            } })
        }
    }

    setAttributes()
    {
        this.attributes = {}
        this.attributes.group = this.references.items.get('attributes')[0]
        this.attributes.inter = 0.75
        this.attributes.names = ['role', 'at', 'with']
        this.attributes.items = {}
        this.attributes.status = 'hidden'
        this.attributes.originalY = this.attributes.group.position.y

        for(const child of this.attributes.group.children)
        {
            const item = {}
            // item.textCanvas = this.texts[child.name]
            item.group = child
            item.visible = false
            item.group.visible = false
            const textMesh = item.group.children.find(_child => _child.name.startsWith('text'))
            item.textCanvas = new TextCanvas(
                this.texts.fontFamily,
                this.texts.fontWeight,
                this.texts.fontSizeMultiplier * 0.23,
                1.4,
                0.45,
                this.texts.density,
                'center',
                0.2
            )

            this.texts.createMaterialOnMesh(textMesh, item.textCanvas.texture)

            this.attributes.items[child.name] = item
        }

        this.attributes.update = () =>
        {
            if(this.attributes.status === 'hiding')
                return

            this.attributes.status = 'hiding'
            let i = 0
            for(const name of this.attributes.names)
            {
                const item = this.attributes.items[name]

                gsap.to(item.group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.1 * i, ease: 'power2.in', overwrite: true })
                i++
            }

            gsap.delayedCall(1, () =>
            {
                this.attributes.status = 'visible'

                let i = 0
                for(const name of this.attributes.names)
                {
                    const item = this.attributes.items[name]
                    const attribute = this.navigation.current.attributes[name]

                    if(attribute)
                    {
                        item.group.visible = true
                        gsap.to(item.group.scale, { x: 1, y: 1, z: 1, duration: 1, delay: 0.2 * i, ease: 'back.out(2)', overwrite: true })

                        item.textCanvas.updateText(attribute)

                        item.group.position.y = - i * 0.75
                        
                        i++
                    }
                }

                this.attributes.group.position.y = this.attributes.originalY + (i - 1) * 0.75 / 2
            })
        }
    }

    setAdjacents()
    {
        this.adjacents = {}
        this.adjacents.status = 'hidden'

        /**
         * Previous
         */
        this.adjacents.previous = {}
        this.adjacents.previous.group = this.references.items.get('previous')[0]
        this.adjacents.previous.inner = this.adjacents.previous.group.children[0]

        // Text
        this.adjacents.previous.textMesh = this.adjacents.previous.inner.children.find(_child => _child.name.startsWith('text'))
        this.adjacents.previous.textCanvas = new TextCanvas(
            this.texts.fontFamily,
            this.texts.fontWeight,
            this.texts.fontSizeMultiplier * 0.3,
            1.25,
            0.75,
            this.texts.density,
            'center',
            0.3
        )
        this.texts.createMaterialOnMesh(this.adjacents.previous.textMesh, this.adjacents.previous.textCanvas.texture)

        // Arrow
        const arrowPrevious = this.references.items.get('arrowPreviousProject')[0]
        arrowPrevious.material = this.hover.inactiveMaterial
        
        // Intersect
        const intersectPrevious = this.references.items.get('intersectPreviousProject')[0]
        const intersectPreviousPosition = new THREE.Vector3()
        intersectPrevious.getWorldPosition(intersectPreviousPosition)

        this.adjacents.previous.intersect = this.game.rayCursor.addIntersect({
            active: false,
            shape: new THREE.Sphere(intersectPreviousPosition, intersectPrevious.scale.x),
            onClick: () =>
            {
                this.previousProject(true)
            },
            onEnter: () =>
            {
                arrowPrevious.material = this.hover.activeMaterial
            },
            onLeave: () =>
            {
                arrowPrevious.material = this.hover.inactiveMaterial
            }
        })

        /**
         * Next
         */
        this.adjacents.next = {}
        this.adjacents.next.group = this.references.items.get('next')[0]
        this.adjacents.next.inner = this.adjacents.next.group.children[0]

        // Text
        this.adjacents.next.textMesh = this.adjacents.next.inner.children.find(_child => _child.name.startsWith('text'))
        this.adjacents.next.textCanvas = new TextCanvas(
            this.texts.fontFamily,
            this.texts.fontWeight,
            this.texts.fontSizeMultiplier * 0.3,
            1.25,
            0.75,
            this.texts.density,
            'center',
            0.3
        )
        this.texts.createMaterialOnMesh(this.adjacents.next.textMesh, this.adjacents.next.textCanvas.texture)

        // Arrow
        const arrowNext = this.references.items.get('arrowNextProject')[0]
        arrowNext.material = this.hover.inactiveMaterial
        
        // Intersect
        const intersectNext = this.references.items.get('intersectNextProject')[0]

        const intersectNextPosition = new THREE.Vector3()
        intersectNext.getWorldPosition(intersectNextPosition)

        this.adjacents.next.intersect = this.game.rayCursor.addIntersect({
            active: false,
            shape: new THREE.Sphere(intersectNextPosition, intersectNext.scale.x),
            onClick: () =>
            {
                this.nextProject()
            },
            onEnter: () =>
            {
                arrowNext.material = this.hover.activeMaterial
            },
            onLeave: () =>
            {
                arrowNext.material = this.hover.inactiveMaterial
            }
        })

        /**
         * Update
         */
        this.adjacents.update = () =>
        {
            if(this.adjacents.status === 'hiding')
                return

            this.adjacents.status = 'hiding'

            gsap.to(this.adjacents.previous.inner.rotation, { z: Math.PI * 0.5, duration: 0.5, delay: 0, ease: 'power2.in', overwrite: true })
            gsap.to(this.adjacents.next.inner.rotation, { z: - Math.PI * 0.5, duration: 0.5, delay: 0.2, ease: 'power2.in', overwrite: true })

            gsap.delayedCall(1, () =>
            {
                this.adjacents.status = 'visible'

                gsap.to(this.adjacents.previous.inner.rotation, { z: 0, duration: 1, delay: 0, ease: 'back.out(2)', overwrite: true })
                gsap.to(this.adjacents.next.inner.rotation, { z: 0, duration: 1, delay: 0.4, ease: 'back.out(2)', overwrite: true })

                this.adjacents.previous.textCanvas.updateText(this.navigation.previous.titleSmall)
                this.adjacents.next.textCanvas.updateText(this.navigation.next.titleSmall)
            })
        }
    }

    setTitle()
    {
        this.title = {}
        this.title.status = 'hidden'
        this.title.group = this.references.items.get('title')[0]
        this.title.inner = this.title.group.children[0]
        this.title.textMesh = this.title.inner.children.find(_child => _child.name.startsWith('text'))
        this.title.textCanvas = new TextCanvas(
            this.texts.fontFamily,
            this.texts.fontWeight,
            this.texts.fontSizeMultiplier * 0.4,
            4,
            0.6,
            this.texts.density,
            'center'
        )
        this.texts.createMaterialOnMesh(this.title.textMesh, this.title.textCanvas.texture)

        this.title.update = (direction) =>
        {
            if(this.title.status === 'hiding')
                return

            this.title.status = 'hiding'

            const rotationDirection = direction === ProjectsArea.DIRECTION_NEXT ? - 1 : 1

            this.title.inner.rotation.x = 0
            gsap.to(this.title.inner.rotation, { x: Math.PI * rotationDirection, duration: 1, delay: 0, ease: 'power2.in', overwrite: true, onComplete: () =>
            {
                this.title.status = 'visible'

                gsap.to(this.title.inner.rotation, { x: Math.PI * 2 * rotationDirection, duration: 1, delay: 0, ease: 'back.out(2)', overwrite: true })

                this.title.textCanvas.updateText(this.navigation.current.title)
            } })
        }
    }

    setUrl()
    {
        this.url = {}
        this.url.status = 'hidden'
        this.url.group = this.references.items.get('url')[0]
        this.url.inner = this.url.group.children[0]

        // Text
        this.url.textMesh = this.url.inner.children.find(_child => _child.name.startsWith('text'))
        this.url.panel = this.url.inner.children.find(_child => _child.name.startsWith('panel'))
        this.url.textCanvas = new TextCanvas(
            this.texts.fontFamily,
            this.texts.fontWeight,
            this.texts.fontSizeMultiplier * 0.23,
            4,
            0.2,
            this.texts.density,
            'center'
        )
        this.url.mixStrength = uniform(0)

        // Material
        const material = new MeshDefaultMaterial({
            colorNode: this.texts.baseColor,
            hasWater: false,
            alphaNode: texture(this.url.textCanvas.texture).r,
            transparent: true
        })
        
        const baseOutput = material.outputNode
        
        material.outputNode = Fn(() =>
        {
            return vec4(
                mix(
                    mix(
                        baseOutput.rgb,
                        this.texts.baseColor,
                        this.shadeMix.texts.mixUniform
                    ),
                    this.texts.baseColor.mul(1.5),
                    this.url.mixStrength
                ),
                baseOutput.a
            )
        })()

        // Mesh
        this.url.textMesh.castShadow = false
        this.url.textMesh.receiveShadow = false
        this.url.textMesh.material = material

        // Intersect
        const intersect = this.references.items.get('intersectUrl')[0]
        intersect.visible = false
 
        this.url.intersect = this.game.rayCursor.addIntersect({
            active: false,
            shape: intersect,
            onClick: () =>
            {
                this.url.open()
            },
            onEnter: () =>
            {
                this.url.mixStrength.value = 1
            },
            onLeave: () =>
            {
                this.url.mixStrength.value = 0
            }
        })

        // Update
        this.url.update = (direction) =>
        {
            if(this.url.status === 'hiding')
                return

            this.url.status = 'hiding'

            const rotationDirection = direction === ProjectsArea.DIRECTION_NEXT ? - 1 : 1

            this.url.inner.rotation.x = 0
            gsap.to(this.url.inner.rotation, { x: Math.PI * rotationDirection, duration: 1, delay: 0.3, ease: 'power2.in', overwrite: true, onComplete: () =>
            {
                this.url.status = 'visible'

                gsap.to(this.url.inner.rotation, { x: Math.PI * 2 * rotationDirection, duration: 1, delay: 0, ease: 'back.out(2)', overwrite: true })

                this.url.textCanvas.updateText(this.navigation.current.url.replace(/https?:\/\//, ''))

                const ratio = this.url.textCanvas.getMeasure().width / this.texts.density
                this.url.panel.scale.x = ratio + 0.2

            } })
        }

        // Open
        this.url.open = () =>
        {
            if(this.navigation.current.url)
            {
                window.open(this.navigation.current.url, '_blank')
            }
        }
    }

    setDistinctions()
    {
        this.distinctions = {}
        this.distinctions.status = 'hidden'
        this.distinctions.group = this.references.items.get('distinctions')[0]
        this.distinctions.names = ['awwwards', 'cssda', 'fwa']
        this.distinctions.items = {}
        this.distinctions.items.awwwards = this.distinctions.group.children.find(_child => _child.name.startsWith('awwwards'))
        this.distinctions.items.fwa = this.distinctions.group.children.find(_child => _child.name.startsWith('fwa'))
        this.distinctions.items.cssda = this.distinctions.group.children.find(_child => _child.name.startsWith('cssda'))

        this.distinctions.positions = [
            [
                [0, 0],
            ],
            [
                [-0.4582188129425049, -0.2090435028076172],
                [0.4859628677368164, 0.47049903869628906],
            ],
            [
                [-0.7032163143157959, -0.2090439796447754],
                [0.8216180801391602, -0.16075992584228516],
                [0.1332714557647705, 0.47049903869628906],
            ],
        ]

        this.distinctions.update = () =>
        {
            if(this.distinctions.status === 'hiding')
                return

            this.distinctions.status = 'hiding'
            let i = 0
            for(const name of this.distinctions.names)
            {
                const item = this.distinctions.items[name]

                gsap.to(item.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.1 * i, ease: 'power2.in', overwrite: true })
                i++
            }

            gsap.delayedCall(1, () =>
            {
                this.distinctions.status = 'visible'

                let i = 0
                const positions = this.distinctions.positions[this.navigation.current.distinctions.length - 1]
                for(const name of this.navigation.current.distinctions)
                {
                    const item = this.distinctions.items[name]

                    item.visible = true
                    gsap.to(item.scale, { x: 1, y: 1, z: 1, duration: 1, delay: 0.2 * i, ease: 'back.out(2)', overwrite: true })

                    item.position.x = positions[i][0]
                    item.position.z = positions[i][1]

                    i++
                }
            })
        } 
    }

    setPendulum()
    {
        this.references.items.get('balls')[0].rotation.reorder('YXZ')
        const timeline0 = gsap.timeline({ yoyo: true, repeat: -1 })
        timeline0.to(this.references.items.get('balls')[0].rotation, { x: 0.75, ease: 'power2.out', delay: 0.75, duration: 0.75 })
        
        const timeline1 = gsap.timeline({ yoyo: true, repeat: -1, delay: 1.5 })
        timeline1.to(this.references.items.get('balls')[1].rotation, { x: -0.75, ease: 'power2.out', delay: 0.75, duration: 0.75 })
    }

    setBlackBoard()
    {
        this.blackBoard = {}
        this.blackBoard.active = true
        this.blackBoard.group = this.references.items.get('blackBoard')[0]
        this.blackBoard.parent = this.blackBoard.group.parent

        // Jump timeline
        this.blackBoard.timeline = gsap.timeline({
            repeat: -1,
            repeatDelay: 5,
            paused: true,
            onRepeat: () =>
            {
                if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING || !this.blackBoard.active)
                    this.blackBoard.timeline.pause()
            }
        })

        this.blackBoard.timeline.to(this.blackBoard.group.position, { y: 0.25, ease: 'power2.out', duration: 0.7 }, 0 + 2)
        this.blackBoard.timeline.to(this.blackBoard.group.position, { y: 0, ease: 'power2.in', duration: 0.7 }, 0.7 + 2)

        this.blackBoard.timeline.to(this.blackBoard.group.rotation, { x: 0.1, duration: 0.15 }, 0 + 2)
        this.blackBoard.timeline.to(this.blackBoard.group.rotation, { x: -0.1, duration: 0.3 }, 0.15 + 2)
        this.blackBoard.timeline.to(this.blackBoard.group.rotation, { x: 0.1, duration: 0.3 }, 0.45 + 2)
        this.blackBoard.timeline.to(this.blackBoard.group.rotation, { x: -0.1, duration: 0.3 }, 0.75 + 2)
        this.blackBoard.timeline.to(this.blackBoard.group.rotation, { x: 0, duration: 0.3 }, 1.05 + 2)

        // Labels
        this.blackBoard.labelsGamepadPlaystation = this.references.items.get('blackboardLabelsGamepadPlaystation')[0]
        this.blackBoard.labelsGamepadXbox = this.references.items.get('blackboardLabelsGamepadXbox')[0]
        this.blackBoard.labelsMouseKeyboard = this.references.items.get('blackboardLabelsMouseKeyboard')[0]
        this.blackBoard.labelsGamepadPlaystation.castShadow = false
        this.blackBoard.labelsGamepadXbox.castShadow = false
        this.blackBoard.labelsMouseKeyboard.castShadow = false
        this.blackBoard.labelsGamepadPlaystation.visible = false
        this.blackBoard.labelsGamepadXbox.visible = false
        
        this.game.inputs.events.on('modeChange', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
            {
                if(this.game.inputs.gamepad.type === 'xbox')
                {
                    this.blackBoard.labelsGamepadXbox.visible = true
                    this.blackBoard.labelsGamepadPlaystation.visible = false
                }
                else
                {
                    this.blackBoard.labelsGamepadXbox.visible = false
                    this.blackBoard.labelsGamepadPlaystation.visible = true
                }
                this.blackBoard.labelsMouseKeyboard.visible = false

                this.blackBoard.parent.add(this.blackBoard.group)
            }
            else if(this.game.inputs.mode === Inputs.MODE_MOUSEKEYBOARD)
            {
                this.blackBoard.labelsGamepadXbox.visible = false
                this.blackBoard.labelsGamepadPlaystation.visible = false
                this.blackBoard.labelsMouseKeyboard.visible = true
                this.blackBoard.parent.add(this.blackBoard.group)
            }
            else if(this.game.inputs.mode === Inputs.MODE_TOUCH)
            {
                this.blackBoard.parent.remove(this.blackBoard.group)
            }
        })

        this.game.inputs.gamepad.events.on('typeChange', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
            {
                if(this.game.inputs.gamepad.type === 'xbox')
                {
                    this.blackBoard.labelsGamepadXbox.visible = true
                    this.blackBoard.labelsGamepadPlaystation.visible = false
                }
                else
                {
                    this.blackBoard.labelsGamepadXbox.visible = false
                    this.blackBoard.labelsGamepadPlaystation.visible = true
                }
            }
        })
    }

    setOven()
    {
        this.oven = {}

        // Blower
        this.oven.blower = this.references.items.get('blower')[0]

        // Charcoal
        this.oven.charcoal = this.references.items.get('charcoal')[0]

        this.oven.threshold = uniform(0.2)

        const alphaNode = Fn(() =>
        {
            const baseUv = uv()

            const voronoi = texture(
                this.game.noises.voronoi,
                baseUv
            ).g

            voronoi.subAssign(this.oven.threshold)

            return voronoi
        })()

        const material = new MeshDefaultMaterial({
            colorNode: color(0x6F6A87),
            alphaNode: alphaNode,
            hasWater: false,
            hasLightBounce: false
        })

        this.oven.charcoal.material = material

        // Debug
        this.oven.thresholdBinding = this.game.debug.addManualBinding(
            this.debugPanel,
            this.oven.threshold,
            'value',
            { label: 'ovenThreshold', min: 0, max: 1, step: 0.001 },
            () => - Math.sin(this.game.ticker.elapsedScaled - 0.5) * 0.1 + 0.25
        )
    }

    setGrinder()
    {
        this.grinder = this.references.items.get('grinder')[0]
    }

    setAnvil()
    {
        this.anvil = {}
        this.anvil.frequency = 1
        this.anvil.loopTime = 0
        
        // Hammer
        this.anvil.hammer = this.references.items.get('hammer')[0]
        this.anvil.hammer.rotation.reorder('ZXY')

        // Blade
        this.anvil.blade = this.references.items.get('blade')[0]

        const material = new MeshDefaultMaterial({
            colorNode: color('#a88c7f')
        })
        
        const colorA = uniform(color('#ff8641'))
        const colorB = uniform(color('#ff3e00'))
        const intensity = uniform(1.7)

        const baseOutput = material.outputNode
        material.outputNode = Fn(() =>
        {
            const baseUv = uv(1).toVar()

            const emissiveColor = mix(colorA, colorB, uv().sub(0.5).length().mul(10))
            const emissiveOutput = emissiveColor.div(luminance(emissiveColor)).mul(intensity)

            const mixStrength = baseUv.y.smoothstep(0.4, 0.9)
            const output = mix(baseOutput.rgb, emissiveOutput, mixStrength)

            return vec4(output.rgb, 1)
        })()

        this.anvil.blade.material = material
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'projects')
        })
    }

    open()
    {
        if(this.state === ProjectsArea.STATE_OPEN || this.state === ProjectsArea.STATE_OPENING)
            return

        // State
        this.state = ProjectsArea.STATE_OPENING

        if(this.stateTransition)
            this.stateTransition.kill()

        this.stateTransition = gsap.delayedCall(1.5, () =>
        {
            this.state = ProjectsArea.STATE_OPEN
            this.stateTransition = null
        })

        // Inputs filters
        this.game.inputs.filters.delete('wandering')
        this.game.inputs.filters.add('cinematic')

        // View cinematic
        this.game.view.cinematic.start(this.cinematic.position, this.cinematic.target)

        // Interactive point
        this.game.interactivePoints.temporaryHide()

        // Shade mix
        gsap.to(this.shadeMix.images.mixUniform, { value: this.shadeMix.images.max, duration: 2, ease: 'power2.inOut', overwrite: true })
        gsap.to(this.shadeMix.texts.mixUniform, { value: this.shadeMix.texts.max, duration: 2, ease: 'power2.inOut', overwrite: true })

        // Board
        if(this.blackBoard.active)
        {
            this.blackBoard.timeline.repeat(-1)
            this.blackBoard.timeline.resume()
        }

        // Cursor
        for(const item of this.pagination.items)
            item.intersect.active = item.visible
            
        this.adjacents.next.intersect.active = true
        this.adjacents.previous.intersect.active = true
        this.pagination.previousIntersect.active = true
        this.pagination.nextIntersect.active = true
        this.url.intersect.active = true

        // Deactivate physical vehicle
        this.game.physicalVehicle.deactivate()

        // Buttons
        this.game.inputs.interactiveButtons.clearItems()
        this.game.inputs.interactiveButtons.addItems(['previous', 'next', 'open', 'close'])

        // Sound
        const sound = this.game.audio.groups.get('click')
        if(sound)
            sound.play(true)

        // Achievements
        this.game.achievements.setProgress('projects', this.navigation.current.title)
    }

    close()
    {
        if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING)
            return

        // State
        this.state = ProjectsArea.STATE_CLOSING

        if(this.stateTransition)
            this.stateTransition.kill()

        this.stateTransition = gsap.delayedCall(1.5, () =>
        {
            this.state = ProjectsArea.STATE_CLOSED
            this.stateTransition = null
        })

        // Input filters
        this.game.inputs.filters.delete('cinematic')
        this.game.inputs.filters.add('wandering')

        // View cinematic
        this.game.view.cinematic.end()

        // Shade mix
        gsap.to(this.shadeMix.images.mixUniform, { value: this.shadeMix.images.min, duration: 1.5, ease: 'power2.inOut', overwrite: true })
        gsap.to(this.shadeMix.texts.mixUniform, { value: this.shadeMix.texts.min, duration: 1.5, ease: 'power2.inOut', overwrite: true })

        // Interactive point
        gsap.delayedCall(1, () =>
        {
            this.game.interactivePoints.recover()
        })

        // Cursor
        for(const item of this.pagination.items)
            item.intersect.active = false

        this.adjacents.next.intersect.active = false
        this.adjacents.previous.intersect.active = false
        this.pagination.previousIntersect.active = false
        this.pagination.nextIntersect.active = false
        this.url.intersect.active = false

        // Activate physical vehicle
        this.game.physicalVehicle.activate()
            
        // Buttons
        this.game.inputs.interactiveButtons.clearItems([])

        // Sound
        const sound = this.game.audio.groups.get('click')
        if(sound)
            sound.play(false)
    }

    previous()
    {
        if(this.images.index > 0)
            this.previousImage()
        else
            this.previousProject(false)
    }

    previousImage()
    {
        if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING)
            return

        this.changeImage(this.images.index - 1, ProjectsArea.DIRECTION_PREVIOUS)

        this.blackBoard.active = false
    }

    previousProject(firstImage = false)
    {
        if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING)
            return

        this.changeProject(this.navigation.index - 1, ProjectsArea.DIRECTION_PREVIOUS, firstImage)

        this.blackBoard.active = false
    }

    next()
    {
        if(this.images.index < this.navigation.current.images.length - 1)
            this.nextImage()
        else
            this.nextProject()
    }

    nextImage()
    {
        if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING)
            return

        this.changeImage(this.images.index + 1, ProjectsArea.DIRECTION_NEXT)

        this.blackBoard.active = false
    }

    nextProject()
    {
        if(this.state === ProjectsArea.STATE_CLOSED || this.state === ProjectsArea.STATE_CLOSING)
            return

        this.changeProject(this.navigation.index + 1, ProjectsArea.DIRECTION_NEXT)

        this.blackBoard.active = false
    }

    changeProject(index = 0, direction = ProjectsArea.DIRECTION_NEXT, firstImage = false, silent = false)
    {
        // Loop index
        let loopIndex = index

        if(loopIndex > projectsData.length - 1)
            loopIndex = 0
        else if(loopIndex < 0)
            loopIndex = projectsData.length - 1

        // Save
        this.navigation.index = loopIndex
        this.navigation.current = projectsData[this.navigation.index]
        this.navigation.previous = projectsData[(this.navigation.index - 1) < 0 ? projectsData.length - 1 : this.navigation.index - 1]
        this.navigation.next = projectsData[(this.navigation.index + 1) % projectsData.length]

        // Update components
        this.attributes.update()
        this.adjacents.update()
        this.title.update(direction)
        this.url.update(direction)
        this.distinctions.update()

        // Change image
        let imageIndex = null
        if(firstImage)
            imageIndex = 0
        else
            imageIndex = direction === ProjectsArea.DIRECTION_NEXT ? 0 : this.navigation.current.images.length - 1

        // Sound
        if(!silent)
        {
            this.game.audio.groups.get('click').play()
            this.game.audio.groups.get('assemble').play()
        }

        this.changeImage(imageIndex, direction, silent)

        // Achievements
        if(this.state === ProjectsArea.STATE_OPEN)
            this.game.achievements.setProgress('projects', this.navigation.current.title)
    }

    changeImage(imageIndex = 0, direction = null, silent = false)
    {
        if(direction === null)
            direction = imageIndex > this.images.index ? ProjectsArea.DIRECTION_NEXT : ProjectsArea.DIRECTION_PREVIOUS

        this.images.index = imageIndex

        // Update components
        this.images.update(direction)
        this.pagination.update()

        // Sounds
        if(!silent)
        {
            this.game.audio.groups.get('click').play()
            this.game.audio.groups.get('slide').play()
        }
    }

    update()
    {
        // Oven
        this.oven.blower.scale.y = (Math.sin(this.game.ticker.elapsedScaled) * 0.2 + 0.8)
        this.oven.thresholdBinding.update()

        // Grinder
        this.grinder.rotation.z = - this.game.ticker.elapsedScaled * 0.75

        // Anvil
        const time = this.game.ticker.elapsedScaled * this.anvil.frequency + Math.PI * 0.25
        this.anvil.hammer.rotation.x = Math.pow(1 - Math.abs(Math.sin(time)), 5) - 1

        // Anvil sound
        const loopTime = ((time) / Math.PI) % 1
        if(loopTime < this.anvil.loopTime)
            this.sounds.anvil.play()

        this.anvil.loopTime = loopTime
    }
}
