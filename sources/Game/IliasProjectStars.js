import * as THREE from 'three/webgpu'
import { Game } from './Game.js'
import { InteractivePoints } from './InteractivePoints.js'

export class IliasProjectStars
{
    constructor()
    {
        this.game = Game.getInstance()
        this.points = []

        const base = this.game.respawns?.getByName?.('projects')
        if(!base || !base.position || !this.game.interactivePoints)
            return

        const origin = base.position

        this.group = new THREE.Group()
        this.group.name = 'ilias-project-pedestals-and-gate'
        this.group.visible = (this.game.reveal?.step ?? -1) >= 2

        // 4 separate native InteractivePoints diamonds arranged in a balanced circle
        const radius = 10
        const websites = [
            {
                name: 'Shoili Fashion',
                angle: Math.PI * 1.25,
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0x38bdf8,
                url: 'https://shoili-fashion-222t.vercel.app/',
                projectIndex: 0
            },
            {
                name: 'Coffee Shop',
                angle: Math.PI * 0.75,
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0xfb923c,
                url: 'https://copy-shop-one.vercel.app',
                projectIndex: 1
            },
            {
                name: 'prakriti.com',
                angle: Math.PI * 0.25,
                align: InteractivePoints.ALIGN_LEFT,
                accent: 0x34d399,
                url: null,
                projectIndex: 5
            },
            {
                name: 'School',
                angle: Math.PI * 1.75,
                align: InteractivePoints.ALIGN_LEFT,
                accent: 0xfbbf24,
                url: null,
                projectIndex: 4
            },
        ]

        const pillarMat = new THREE.MeshBasicMaterial({ color: 0x1e1b29 })
        const capMat = new THREE.MeshBasicMaterial({ color: 0x2d2940 })

        for(const site of websites)
        {
            const px = origin.x + Math.cos(site.angle) * radius
            const pz = origin.z + Math.sin(site.angle) * radius
            const py = origin.y || 0

            this.createPedestalPoint(px, py, pz, site, pillarMat, capMat)
        }

        // Note: Social area diamonds (Mail, GitHub, Facebook, LinkedIn) are already created once natively by SocialArea.js from sources/data/social.js

        // Single pedestals for other areas
        const singleAreaPedestals = [
            {
                area: 'career',
                position: new THREE.Vector3(10, 0, -56),
                name: 'FB Automation',
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0x818cf8,
                url: null,
                projectIndex: 2
            },
            {
                area: 'lab',
                position: null,
                name: 'Shasthosathi',
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0x34d399,
                url: null,
                projectIndex: 3
            },
            {
                area: 'bowling',
                position: null,
                name: 'Video Editing',
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0xfb923c,
                url: null,
                projectIndex: 0
            },
            {
                area: 'behindTheScene',
                position: null,
                name: 'Graphic Design',
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0xe879f9,
                url: null,
                projectIndex: 0
            },
            {
                area: 'cookie',
                position: null,
                name: 'Meta Marketing',
                align: InteractivePoints.ALIGN_RIGHT,
                accent: 0xfbbf24,
                url: 'https://www.facebook.com/profile.php?id=61596442882639',
                projectIndex: null
            },
        ]

        for(const entry of singleAreaPedestals)
        {
            const pos = entry.position || this.game.respawns?.getByName?.(entry.area)?.position
            if(!pos)
                continue

            this.createPedestalPoint(pos.x, pos.y || 0, pos.z, entry, pillarMat, capMat)
        }

        // Glowing entrance gate + signboard for all 12 respawn areas
        const areaGates = [
            { name: 'landing',        title: 'HOME AREA',       subtitle: 'Start • MD ILIAS HOSSAIN',            accent: 0x38bdf8, accentCss: '#38bdf8', subColor: '#7dd3fc', offsetZ: 12.5 },
            { name: 'projects',       title: 'PROJECTS AREA',   subtitle: 'Websites • MD ILIAS HOSSAIN',         accent: 0x38bdf8, accentCss: '#38bdf8', subColor: '#7dd3fc', offsetZ: 10.8 },
            { name: 'lab',            title: 'APPS AREA',       subtitle: 'Mobile & Flutter • MD ILIAS HOSSAIN', accent: 0x34d399, accentCss: '#34d399', subColor: '#6ee7b7', offsetZ: 5.5 },
            { name: 'bowling',        title: 'VIDEO EDITING',   subtitle: 'Reels & Shorts • MD ILIAS HOSSAIN',   accent: 0xfb923c, accentCss: '#fb923c', subColor: '#fdba74', offsetZ: 8.5 },
            { name: 'behindTheScene', title: 'GRAPHIC DESIGN',  subtitle: 'Branding & UI • MD ILIAS HOSSAIN',    accent: 0xe879f9, accentCss: '#e879f9', subColor: '#f0abfc', offsetZ: 5.5 },
            { name: 'cookie',         title: 'META MARKETING',  subtitle: 'Ads & Growth • MD ILIAS HOSSAIN',     accent: 0xfbbf24, accentCss: '#fbbf24', subColor: '#fde68a', offsetZ: 8.5 },
            { name: 'career',         title: 'AUTOMATION / AI', subtitle: 'Workflows & Bots • MD ILIAS HOSSAIN', accent: 0x818cf8, accentCss: '#818cf8', subColor: '#a5b4fc', offsetZ: 0, position: new THREE.Vector3(10, 0, -50.5) },
            { name: 'social',         title: 'SOCIAL AREA',     subtitle: 'GitHub • FB • LinkedIn',              accent: 0x2dd4bf, accentCss: '#2dd4bf', subColor: '#5eead4', offsetZ: 12.0 },
            { name: 'circuit',        title: 'CIRCUIT AREA',    subtitle: 'Racing Track • MD ILIAS HOSSAIN',     accent: 0xf87171, accentCss: '#f87171', subColor: '#fca5a5', offsetZ: 12.5 },
            { name: 'achievements',   title: 'ACHIEVEMENTS',    subtitle: 'Milestones • MD ILIAS HOSSAIN',       accent: 0xfacc15, accentCss: '#facc15', subColor: '#fef08a', offsetZ: 8.5 },
            { name: 'altar',          title: 'ALTAR AREA',      subtitle: 'Secret Zone • MD ILIAS HOSSAIN',      accent: 0xc084fc, accentCss: '#c084fc', subColor: '#d8b4fe', offsetZ: 5.5 },
            { name: 'timeMachine',    title: 'TIME MACHINE',    subtitle: 'Retro Secret • MD ILIAS HOSSAIN',     accent: 0x60a5fa, accentCss: '#60a5fa', subColor: '#93c5fd', offsetZ: 5.5 },
        ]

        for(const area of areaGates)
        {
            const gatePosition = area.position || this.game.respawns?.getByName?.(area.name)?.position
            if(!gatePosition)
                continue

            const gate = this.createEntranceGate(
                gatePosition,
                area.title,
                area.subtitle,
                area.accent,
                area.accentCss,
                area.subColor,
                pillarMat,
                area.offsetZ
            )
            gate.name = `ilias-gate-${area.name}`
            this.group.add(gate)
        }

        if(this.game.scene)
            this.game.scene.add(this.group)
    }

    createPedestalPoint(px, py, pz, item, pillarMat, capMat)
    {
        const position = new THREE.Vector3(px, py + 1.5, pz)

        // Small glowing pedestal/pillar underneath each diamond
        const pedestal = new THREE.Group()
        pedestal.position.set(px, py, pz)

        const baseBox = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.22, 8), capMat)
        baseBox.position.y = 0.11
        pedestal.add(baseBox)

        const column = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.85, 8), pillarMat)
        column.position.y = 0.62
        pedestal.add(column)

        const glowRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.46, 0.06, 8, 24),
            new THREE.MeshBasicMaterial({ color: item.accent })
        )
        glowRing.rotation.x = Math.PI / 2
        glowRing.position.y = 1.06
        pedestal.add(glowRing)

        this.group.add(pedestal)

        const point = this.game.interactivePoints.create(
            position,
            item.name,
            item.align,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                if(item.url)
                {
                    if(item.url.startsWith('mailto:'))
                        window.location.href = item.url
                    else
                        window.open(item.url, '_blank', 'noopener,noreferrer')
                }
                else if(typeof window.iliasOpenProject === 'function')
                    window.iliasOpenProject(item.projectIndex)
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

        this.points.push(point)
        return point
    }

    createEntranceGate(pos, title, subtitle, accentHex, accentCss, subColor, pillarMat, offsetZ = 8.5)
    {
        const gate = new THREE.Group()
        gate.position.set(pos.x, pos.y || 0, pos.z + offsetZ)

        const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.55), pillarMat)
        gatePillarL.position.set(-5.0, 0.6, 0)
        gate.add(gatePillarL)

        const gatePillarR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.4, 0.55), pillarMat)
        gatePillarR.position.set(5.0, 0.6, 0)
        gate.add(gatePillarR)

        const gateBeam = new THREE.Mesh(
            new THREE.BoxGeometry(10.8, 0.35, 0.65),
            new THREE.MeshBasicMaterial({ color: accentHex })
        )
        gateBeam.position.set(0, 2.85, 0)
        gate.add(gateBeam)

        const signCanvas = document.createElement('canvas')
        signCanvas.width = 640
        signCanvas.height = 140
        const ctx = signCanvas.getContext('2d')
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(0, 0, 640, 140)
        ctx.strokeStyle = accentCss
        ctx.lineWidth = 10
        ctx.strokeRect(6, 6, 628, 128)
        ctx.fillStyle = '#ffffff'
        ctx.font = '900 48px "Nunito", "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(title, 320, 56)
        ctx.fillStyle = subColor
        ctx.font = 'bold 28px "Nunito", "Segoe UI", sans-serif'
        ctx.fillText(subtitle, 320, 102)

        const signTex = new THREE.CanvasTexture(signCanvas)
        signTex.colorSpace = THREE.SRGBColorSpace
        const signBoard = new THREE.Mesh(
            new THREE.PlaneGeometry(5.6, 1.25),
            new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
        )
        signBoard.position.set(0, 3.55, 0)
        gate.add(signBoard)

        return gate
    }
}
