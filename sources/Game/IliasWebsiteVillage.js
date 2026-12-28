import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class IliasWebsiteVillage
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-website-village'

        const baseRespawn = this.game.respawns?.getByName?.('projects')
        if(!baseRespawn || !baseRespawn.position)
            return

        // Shift cleanly behind the main billboard so nothing blocks the camera view
        const origin = {
            x: baseRespawn.position.x,
            y: 0,
            z: baseRespawn.position.z - 22
        }

        // Cross-shaped dark neon-striped roads forming a 2x2 mini-city block
        const roadMat = new THREE.MeshBasicMaterial({ color: 0x161922 })
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
        const neonLineMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee })

        const roadX = new THREE.Mesh(new THREE.BoxGeometry(34, 0.08, 6.2), roadMat)
        roadX.position.set(origin.x, 0.04, origin.z)
        this.group.add(roadX)

        const roadZ = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 28), roadMat)
        roadZ.position.set(origin.x, 0.04, origin.z)
        this.group.add(roadZ)

        // Glowing center road stripes
        const stripeX = new THREE.Mesh(new THREE.BoxGeometry(32, 0.1, 0.2), stripeMat)
        stripeX.position.set(origin.x, 0.05, origin.z)
        this.group.add(stripeX)

        const stripeZ = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 26), stripeMat)
        stripeZ.position.set(origin.x, 0.05, origin.z)
        this.group.add(stripeZ)

        // 2x2 grid: all 4 houses face the wide center road cleanly!
        const websites = [
            { title: 'SHOILI FASHION', sub: 'E-Commerce', accent: 0x38bdf8, wall: 0x263248, roof: 0x0f172a, style: 'fashion', offset: { x: -8.5, z: -8.0 }, rotY: 0,       projectIndex: 0, liveUrl: 'https://shoili-fashion-222t.vercel.app/' },
            { title: 'COFFEE SHOP',    sub: 'Retail Web', accent: 0xfb923c, wall: 0x3b2f2f, roof: 0x1c1412, style: 'cafe',    offset: { x:  8.5, z: -8.0 }, rotY: 0,       projectIndex: 1, liveUrl: 'https://copy-shop-one.vercel.app' },
            { title: 'PRAKRITI.COM',   sub: 'Full-Stack', accent: 0x34d399, wall: 0x22362e, roof: 0x0d1f18, style: 'eco',     offset: { x: -8.5, z:  8.0 }, rotY: Math.PI, projectIndex: 5, liveUrl: null },
            { title: 'SCHOOL',         sub: 'Education',  accent: 0xfbbf24, wall: 0x323044, roof: 0x161426, style: 'school',  offset: { x:  8.5, z:  8.0 }, rotY: Math.PI, projectIndex: 4, liveUrl: null },
        ]

        this.houses = []

        // Shared materials
        const wallMat = new THREE.MeshBasicMaterial({ color: 0x2b3040 })
        const trimMat = new THREE.MeshBasicMaterial({ color: 0x1e2230 })
        const roofMat = new THREE.MeshBasicMaterial({ color: 0x0f131f })
        const grassMat = new THREE.MeshBasicMaterial({ color: 0x2e6f40 })
        const pathMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
        const doorGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd97d })
        const trunkMat = new THREE.MeshBasicMaterial({ color: 0x5c3a21 })
        const bushMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 })
        const bushAltMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b })

        // Create a reusable glowing multi-pane window texture
        const winTex = this.createWindowTexture()
        const winMat = new THREE.MeshBasicMaterial({ map: winTex })

        for(const site of websites)
        {
            const house = new THREE.Group()
            house.position.set(
                origin.x + site.offset.x,
                0,
                origin.z + site.offset.z
            )
            house.rotation.y = site.rotY || 0

            // Green garden plot
            const lawn = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 8.6), grassMat)
            lawn.position.y = 0.11
            house.add(lawn)

            // Glowing cyan/accent plot border
            const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(10.95, 0.28, 8.75))
            const border = new THREE.LineSegments(
                borderGeo,
                new THREE.LineBasicMaterial({ color: site.accent })
            )
            border.position.y = 0.15
            house.add(border)

            // Paved walkway leading from the front door to the road
            const walkway = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.24, 2.3), pathMat)
            walkway.position.set(0, 0.12, 3.05)
            house.add(walkway)

            // Main house walls (unique color per website project)
            const siteWallMat = new THREE.MeshBasicMaterial({ color: site.wall })
            const siteRoofMat = new THREE.MeshBasicMaterial({ color: site.roof })
            const body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.1, 4.4), siteWallMat)
            body.position.y = 1.77
            house.add(body)

            // 2nd-story architectural wing/gable for a modern villa silhouette
            if(site.style === 'fashion')
            {
                const upper = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 3.2), siteWallMat)
                upper.position.set(1.1, 4.0, -0.3)
                house.add(upper)
                const upperWin = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), winMat)
                upperWin.position.set(1.1, 4.05, 1.32)
                house.add(upperWin)
            }
            else if(site.style === 'cafe')
            {
                const awning = new THREE.Mesh(
                    new THREE.BoxGeometry(5.6, 0.22, 1.5),
                    new THREE.MeshBasicMaterial({ color: 0xfb923c })
                )
                awning.position.set(0, 2.35, 2.8)
                awning.rotation.x = 0.25
                house.add(awning)
            }
            else if(site.style === 'school')
            {
                const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), siteWallMat)
                tower.position.set(0, 4.3, 0)
                house.add(tower)
                const towerCap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 4), siteRoofMat)
                towerCap.position.set(0, 6.0, 0)
                towerCap.rotation.y = Math.PI / 4
                house.add(towerCap)
            }

            // Front porch overhang & base step
            const porch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 1.3), trimMat)
            porch.position.set(0, 0.32, 2.7)
            house.add(porch)

            const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.45), roofMat)
            porchRoof.position.set(0, 2.45, 2.65)
            house.add(porchRoof)

            // Dark interior doorway opening revealed when the door swings open
            const doorwayInterior = new THREE.Mesh(
                new THREE.PlaneGeometry(1.26, 2.02),
                new THREE.MeshBasicMaterial({ color: 0x0b0f19 })
            )
            doorwayInterior.position.set(0, 1.26, 2.22)
            house.add(doorwayInterior)

            // Hinged bright golden glowing front doorway
            const doorPivot = new THREE.Group()
            doorPivot.position.set(-0.625, 1.26, 2.24)
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.0, 0.12), doorGlowMat)
            door.position.set(0.625, 0, 0)
            doorPivot.add(door)
            const knob = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0x1e2230 })
            )
            knob.position.set(1.06, -0.05, 0.08)
            doorPivot.add(knob)
            house.add(doorPivot)

            // Pitched dark roof with glowing accent ridge line
            const roof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 2.1, 4), siteRoofMat)
            roof.position.y = 4.35
            roof.rotation.y = Math.PI / 4
            house.add(roof)

            const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.14, 4.7), new THREE.MeshBasicMaterial({ color: site.accent }))
            roofTrim.position.y = 3.34
            house.add(roofTrim)

            // Multi-pane glowing windows on front, left, right & back
            const frontWinL = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), winMat)
            frontWinL.position.set(-1.85, 1.85, 2.22)
            house.add(frontWinL)

            const frontWinR = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), winMat)
            frontWinR.position.set(1.85, 1.85, 2.22)
            house.add(frontWinR)

            const backWin = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), winMat)
            backWin.position.set(0, 1.85, -2.22)
            backWin.rotation.y = Math.PI
            house.add(backWin)

            const sideWinL = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), winMat)
            sideWinL.position.set(-3.02, 1.85, 0)
            sideWinL.rotation.y = -Math.PI / 2
            house.add(sideWinL)

            const sideWinR = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), winMat)
            sideWinR.position.set(3.02, 1.85, 0)
            sideWinR.rotation.y = Math.PI / 2
            house.add(sideWinR)

            // Cute garden bushes & small trees flanking the house
            const trees = [
                { x: -4.2, z:  2.2, alt: false },
                { x:  4.2, z:  2.2, alt: true  },
                { x: -4.2, z: -2.0, alt: false },
                { x:  4.2, z: -2.0, alt: false },
            ]
            for(const t of trees)
            {
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.0, 6), trunkMat)
                trunk.position.set(t.x, 0.6, t.z)
                house.add(trunk)

                const crown = new THREE.Mesh(
                    new THREE.DodecahedronGeometry(0.85, 0),
                    t.alt ? bushAltMat : bushMat
                )
                crown.position.set(t.x, 1.65, t.z)
                house.add(crown)
            }

            // Large crisp front-facing rooftop website name sign
            const signTex = this.createSignTexture(site.title, site.sub, '#' + site.accent.toString(16).padStart(6, '0'))
            const sign = new THREE.Mesh(
                new THREE.PlaneGeometry(5.8, 1.45),
                new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
            )
            sign.position.set(0, 6.2, 0.2)
            house.add(sign)

            // Neon edge accent along the center road
            const roadDot = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.35), neonLineMat)
            roadDot.position.set(0, 0.15, 4.4)
            house.add(roadDot)

            const wx = origin.x + site.offset.x
            const wz = origin.z + site.offset.z
            const dir = site.rotY === Math.PI ? -1 : 1
            this.houses.push({
                site,
                group: house,
                doorPivot,
                doorOpen: 0,
                worldX: wx,
                worldZ: wz,
                doorWorld: { x: wx, z: wz + dir * 3.05 },
                porchWorld: { x: wx, z: wz + dir * 4.35 },
                insideWorld: { x: wx, z: wz + dir * 0.95 },
            })

            this.group.add(house)
        }

        // Cute low-poly 3D cartoon character that steps out of the car and walks inside
        this.character = this.createCartoonCharacter()
        this.character.visible = false
        this.group.add(this.character)

        this.state = 'idle' // idle | step_out | walk_to_door | open_door | enter_house | closing
        this.stateTime = 0
        this.walkPhase = 0
        this.activeHouse = null
        this.lastTriggeredHouse = null
        this.charStart = { x: 0, z: 0 }
        this.charPos = { x: 0, z: 0 }

        if(this.game.scene)
            this.game.scene.add(this.group)

        if(this.game.ticker?.events?.on)
        {
            this.game.ticker.events.on('tick', () =>
            {
                this.update()
            }, 10)
        }
    }

    createCartoonCharacter()
    {
        const root = new THREE.Group()
        root.name = 'ilias-cartoon-character'

        const bodyPivot = new THREE.Group()
        root.add(bodyPivot)

        const skinMat = new THREE.MeshBasicMaterial({ color: 0xfcd5b5 })
        const hairMat = new THREE.MeshBasicMaterial({ color: 0x1e293b })
        const shirtMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        const pantsMat = new THREE.MeshBasicMaterial({ color: 0x334155 })
        const shoeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc })
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a })

        // Subtle ground shadow
        const shadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.42, 16),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })
        )
        shadow.rotation.x = -Math.PI / 2
        shadow.position.y = 0.04
        root.add(shadow)

        // Legs (pivoted at hip)
        const legGeo = new THREE.BoxGeometry(0.18, 0.48, 0.18)
        const shoeGeo = new THREE.BoxGeometry(0.2, 0.12, 0.28)

        const leftLeg = new THREE.Group()
        leftLeg.position.set(-0.13, 0.52, 0)
        const leftLegMesh = new THREE.Mesh(legGeo, pantsMat)
        leftLegMesh.position.y = -0.24
        leftLeg.add(leftLegMesh)
        const leftShoe = new THREE.Mesh(shoeGeo, shoeMat)
        leftShoe.position.set(0, -0.46, 0.05)
        leftLeg.add(leftShoe)
        bodyPivot.add(leftLeg)

        const rightLeg = new THREE.Group()
        rightLeg.position.set(0.13, 0.52, 0)
        const rightLegMesh = new THREE.Mesh(legGeo, pantsMat)
        rightLegMesh.position.y = -0.24
        rightLeg.add(rightLegMesh)
        const rightShoe = new THREE.Mesh(shoeGeo, shoeMat)
        rightShoe.position.set(0, -0.46, 0.05)
        rightLeg.add(rightShoe)
        bodyPivot.add(rightLeg)

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.3), shirtMat)
        torso.position.y = 0.82
        bodyPivot.add(torso)

        // Arms (pivoted at shoulder)
        const armGeo = new THREE.BoxGeometry(0.14, 0.44, 0.14)
        const handGeo = new THREE.SphereGeometry(0.08, 8, 8)

        const leftArm = new THREE.Group()
        leftArm.position.set(-0.34, 1.05, 0)
        const leftArmMesh = new THREE.Mesh(armGeo, shirtMat)
        leftArmMesh.position.y = -0.2
        leftArm.add(leftArmMesh)
        const leftHand = new THREE.Mesh(handGeo, skinMat)
        leftHand.position.y = -0.44
        leftArm.add(leftHand)
        bodyPivot.add(leftArm)

        const rightArm = new THREE.Group()
        rightArm.position.set(0.34, 1.05, 0)
        const rightArmMesh = new THREE.Mesh(armGeo, shirtMat)
        rightArmMesh.position.y = -0.2
        rightArm.add(rightArmMesh)
        const rightHand = new THREE.Mesh(handGeo, skinMat)
        rightHand.position.y = -0.44
        rightArm.add(rightHand)
        bodyPivot.add(rightArm)

        // Head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), skinMat)
        head.position.y = 1.42
        bodyPivot.add(head)

        // Cute hair cap
        const hair = new THREE.Mesh(
            new THREE.SphereGeometry(0.335, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            hairMat
        )
        hair.position.y = 1.45
        hair.rotation.x = -0.15
        bodyPivot.add(hair)

        // Eyes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat)
        eyeL.position.set(-0.1, 1.43, 0.28)
        bodyPivot.add(eyeL)

        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat)
        eyeR.position.set(0.1, 1.43, 0.28)
        bodyPivot.add(eyeR)

        root.userData = { bodyPivot, leftLeg, rightLeg, leftArm, rightArm }
        root.scale.setScalar(1.15)
        return root
    }

    setWalkPose(active, speed = 1)
    {
        const { bodyPivot, leftLeg, rightLeg, leftArm, rightArm } = this.character.userData
        if(active)
        {
            const swing = Math.sin(this.walkPhase) * 0.72
            leftLeg.rotation.x = swing
            rightLeg.rotation.x = -swing
            leftArm.rotation.x = -swing * 0.85
            rightArm.rotation.x = swing * 0.85
            bodyPivot.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.08 * speed
        }
        else
        {
            leftLeg.rotation.x *= 0.8
            rightLeg.rotation.x *= 0.8
            leftArm.rotation.x *= 0.8
            rightArm.rotation.x *= 0.8
            bodyPivot.position.y *= 0.8
        }
    }

    update()
    {
        const vehiclePos = this.game.physicalVehicle?.position || this.game.player?.position
        if(!vehiclePos || !this.houses.length)
            return

        const dt = Math.min(this.game.ticker?.deltaScaled || this.game.ticker?.delta || 0.016, 0.05)

        // Reset lastTriggeredHouse when the car drives away
        if(this.lastTriggeredHouse && this.state === 'idle')
        {
            const dx = vehiclePos.x - this.lastTriggeredHouse.doorWorld.x
            const dz = vehiclePos.z - this.lastTriggeredHouse.doorWorld.z
            if(Math.hypot(dx, dz) > 9.5)
                this.lastTriggeredHouse = null
        }

        if(this.state === 'idle')
        {
            for(const h of this.houses)
            {
                if(h === this.lastTriggeredHouse)
                    continue

                const dist = Math.hypot(vehiclePos.x - h.doorWorld.x, vehiclePos.z - h.doorWorld.z)
                if(dist < 6.4)
                {
                    this.activeHouse = h
                    this.lastTriggeredHouse = h
                    this.state = 'step_out'
                    this.stateTime = 0
                    this.walkPhase = 0

                    // Spawn cartoon character right beside the car, facing the house door
                    this.charStart = {
                        x: vehiclePos.x + (h.doorWorld.x - vehiclePos.x) * 0.18,
                        z: vehiclePos.z + (h.doorWorld.z - vehiclePos.z) * 0.18
                    }
                    this.charPos = { x: this.charStart.x, z: this.charStart.z }
                    this.character.position.set(this.charPos.x, 0.25, this.charPos.z)
                    this.character.scale.setScalar(1.15)
                    this.character.rotation.y = Math.atan2(
                        h.doorWorld.x - this.charPos.x,
                        h.doorWorld.z - this.charPos.z
                    )
                    this.character.visible = true
                    break
                }
            }
            return
        }

        const h = this.activeHouse
        if(!h)
        {
            this.state = 'idle'
            return
        }

        this.stateTime += dt

        if(this.state === 'step_out')
        {
            const t = Math.min(this.stateTime / 0.45, 1)
            const hop = Math.sin(t * Math.PI) * 0.75
            this.character.position.set(this.charPos.x, 0.22 + hop, this.charPos.z)
            this.character.rotation.y = Math.atan2(
                h.doorWorld.x - this.charPos.x,
                h.doorWorld.z - this.charPos.z
            )
            this.setWalkPose(false)
            if(t >= 1)
            {
                this.state = 'walk_to_door'
                this.stateTime = 0
            }
        }
        else if(this.state === 'walk_to_door')
        {
            const dx = h.doorWorld.x - this.charPos.x
            const dz = h.doorWorld.z - this.charPos.z
            const dist = Math.hypot(dx, dz)
            const speed = 3.6
            this.walkPhase += dt * 11

            if(dist <= 0.18)
            {
                this.charPos.x = h.doorWorld.x
                this.charPos.z = h.doorWorld.z
                this.character.position.set(this.charPos.x, 0.22, this.charPos.z)
                this.character.rotation.y = Math.PI
                this.state = 'open_door'
                this.stateTime = 0
            }
            else
            {
                const step = Math.min(speed * dt, dist)
                this.charPos.x += (dx / dist) * step
                this.charPos.z += (dz / dist) * step
                this.character.position.set(this.charPos.x, 0.22, this.charPos.z)
                this.character.rotation.y = Math.atan2(dx, dz)
                this.setWalkPose(true, 1)
            }
        }
        else if(this.state === 'open_door')
        {
            const t = Math.min(this.stateTime / 0.6, 1)
            const ease = 1 - Math.pow(1 - t, 3)
            h.doorPivot.rotation.y = -Math.PI * 0.58 * ease
            this.setWalkPose(false)
            // Cute arm reach toward door
            this.character.userData.rightArm.rotation.x = -0.9 * Math.sin(t * Math.PI)
            if(t >= 1)
            {
                this.state = 'enter_house'
                this.stateTime = 0
            }
        }
        else if(this.state === 'enter_house')
        {
            const t = Math.min(this.stateTime / 0.75, 1)
            this.walkPhase += dt * 11
            this.charPos.x = h.doorWorld.x + (h.insideWorld.x - h.doorWorld.x) * t
            this.charPos.z = h.doorWorld.z + (h.insideWorld.z - h.doorWorld.z) * t
            this.character.position.set(this.charPos.x, 0.22, this.charPos.z)
            this.character.rotation.y = Math.PI
            this.character.scale.setScalar(1.15 * (1 - t * 0.35))
            this.setWalkPose(true, 0.8)

            if(t >= 1)
            {
                this.character.visible = false
                this.state = 'closing'
                this.stateTime = 0
                if(this.game.menu?.open)
                {
                    this.game.menu.open()
                }
                if(typeof window.iliasOpenProject === 'function')
                {
                    window.iliasOpenProject(h.site.projectIndex)
                }
                if(h.site.liveUrl)
                {
                    window.open(h.site.liveUrl, '_blank', 'noopener,noreferrer')
                }
            }
        }
        else if(this.state === 'closing')
        {
            const t = Math.min(this.stateTime / 0.55, 1)
            h.doorPivot.rotation.y = -Math.PI * 0.58 * (1 - t)
            if(t >= 1)
            {
                h.doorPivot.rotation.y = 0
                this.state = 'idle'
                this.activeHouse = null
            }
        }
    }

    createWindowTexture()
    {
        const canvas = document.createElement('canvas')
        canvas.width = 128
        canvas.height = 128
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffdf8e'
        ctx.fillRect(0, 0, 128, 128)
        ctx.strokeStyle = '#1e2230'
        ctx.lineWidth = 10
        ctx.strokeRect(5, 5, 118, 118)
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(64, 0); ctx.lineTo(64, 128)
        ctx.moveTo(0, 64); ctx.lineTo(128, 64)
        ctx.stroke()
        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }

    createSignTexture(title, sub, accentHex)
    {
        const canvas = document.createElement('canvas')
        canvas.width = 640
        canvas.height = 160
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#0f131f'
        ctx.fillRect(0, 0, 640, 160)
        ctx.strokeStyle = accentHex
        ctx.lineWidth = 12
        ctx.strokeRect(6, 6, 628, 148)
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 52px "Nunito", "Segoe UI", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(title, 320, 64)
        ctx.fillStyle = accentHex
        ctx.font = 'bold 30px "Nunito", "Segoe UI", sans-serif'
        ctx.fillText(sub, 320, 118)
        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
    }
}
