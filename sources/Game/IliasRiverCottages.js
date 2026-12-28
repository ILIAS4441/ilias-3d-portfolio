import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class IliasRiverCottages
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-river-cottages'

        // Cozy low-poly riverside cottage spots relative to existing respawns near the water
        const spots = [
            { respawn: 'landing',  offset: { x: -12, z: -6 }, rotY: 0.4,  roof: 0x8b4513 },
            { respawn: 'cookie',   offset: { x: -10, z:  4 }, rotY: -0.6, roof: 0x475569 },
            { respawn: 'projects', offset: { x:  14, z:  8 }, rotY: 2.1,  roof: 0x9a3412 },
            { respawn: 'social',   offset: { x:  10, z: -8 }, rotY: -2.2, roof: 0x3f6212 },
        ]

        const wallMat = new THREE.MeshBasicMaterial({ color: 0xe7d8c9 })
        const woodMat = new THREE.MeshBasicMaterial({ color: 0x7c4d25 })
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffd166 })
        const trunkMat = new THREE.MeshBasicMaterial({ color: 0x5c3a21 })
        const leafMat = new THREE.MeshBasicMaterial({ color: 0x4d7c0f })
        const leafAltMat = new THREE.MeshBasicMaterial({ color: 0xc2410c })

        for(const s of spots)
        {
            const ref = this.game.respawns?.getByName?.(s.respawn)
            if(!ref || !ref.position)
                continue

            const cottage = new THREE.Group()
            cottage.position.set(
                ref.position.x + s.offset.x,
                ref.position.y || 0,
                ref.position.z + s.offset.z
            )
            cottage.rotation.y = s.rotY

            // Wooden riverside deck
            const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 4.4), woodMat)
            deck.position.y = 0.12
            cottage.add(deck)

            // Cottage body
            const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), wallMat)
            body.position.set(0, 1.35, -0.2)
            cottage.add(body)

            // Pitched roof
            const roof = new THREE.Mesh(
                new THREE.ConeGeometry(2.9, 1.7, 4),
                new THREE.MeshBasicMaterial({ color: s.roof })
            )
            roof.position.set(0, 3.25, -0.2)
            roof.rotation.y = Math.PI / 4
            cottage.add(roof)

            // Chimney
            const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 0.45), wallMat)
            chimney.position.set(0.9, 3.5, -0.6)
            cottage.add(chimney)

            // Door & glowing window
            const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.3, 0.1), woodMat)
            door.position.set(-0.6, 0.9, 1.22)
            cottage.add(door)

            const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), winMat)
            win.position.set(0.7, 1.4, 1.22)
            cottage.add(win)

            // Cozy low-poly trees beside the cottage
            const treeOffsets = [
                { x: -2.4, z: -1.1, alt: false, h: 1.8 },
                { x:  2.3, z:  0.8, alt: true,  h: 1.5 },
            ]
            for(const t of treeOffsets)
            {
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.0, 6), trunkMat)
                trunk.position.set(t.x, 0.5, t.z)
                cottage.add(trunk)

                const crown = new THREE.Mesh(
                    new THREE.DodecahedronGeometry(0.85, 0),
                    t.alt ? leafAltMat : leafMat
                )
                crown.position.set(t.x, t.h, t.z)
                cottage.add(crown)
            }

            this.group.add(cottage)
        }

        if(this.game.scene)
            this.game.scene.add(this.group)
    }
}
