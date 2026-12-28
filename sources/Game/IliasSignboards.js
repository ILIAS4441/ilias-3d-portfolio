import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class IliasSignboards
{
    constructor()
    {
        this.game = Game.getInstance()
        this.group = new THREE.Group()
        this.group.name = 'ilias-signboards'

        const signs = [
            { respawn: 'landing',        line1: '🏠 স্টার্ট / হোম এলাকা',          line2: 'MD ILIAS HOSSAIN • ধীরে চালান',     accent: '#38bdf8', offset: { x: 4, y: 0, z: -4 } },
            { respawn: 'projects',       line1: '🌐 Websites • ওয়েবসাইট এলাকা',      line2: 'সামনে এগিয়ে যান → মূল প্রজেক্ট',     accent: '#60a5fa', offset: { x: 11, y: 0, z: -8 } },
            { respawn: 'lab',            line1: '📱 Apps • অ্যাপস এলাকা',            line2: 'ডানে বাঁক ↪️ • Flutter / Mobile',    accent: '#34d399', offset: { x: -4, y: 0, z: 3 } },
            { respawn: 'career',         line1: '🤖 Automation / AI এলাকা',         line2: 'সাবধান! ধীরে গাড়ি চালান',           accent: '#a78bfa', offset: { x: 4, y: 0, z: 3 } },
            { respawn: 'bowling',        line1: '🎬 Video Editing এলাকা',           line2: 'বামে/সামনে → ভিডিও এডিটিং জোন',     accent: '#f472b6', offset: { x: 4, y: 0, z: -3 } },
            { respawn: 'behindTheScene', line1: '🎨 Graphic Design এলাকা',          line2: 'বামে বাঁক ↩️ • ডিজাইন ও ব্র্যান্ডিং', accent: '#fb923c', offset: { x: -4, y: 0, z: 3 } },
            { respawn: 'social',         line1: '🌍 Social • সোশ্যাল মিডিয়া',       line2: 'GitHub • LinkedIn • Email',         accent: '#38bdf8', offset: { x: 3, y: 0, z: 3 } },
            { respawn: 'cookie',         line1: '✨ Other Sites এলাকা',            line2: 'অন্যান্য প্রজেক্ট ও এক্সপেরিমেন্ট',   accent: '#facc15', offset: { x: -3, y: 0, z: 3 } },
            { respawn: 'achievements',   line1: '🏆 Achievements এলাকা',           line2: 'আপনার অর্জিত মাইলস্টোন দেখুন',      accent: '#fbbf24', offset: { x: -3, y: 0, z: 3 } },
            { respawn: 'circuit',        line1: '🏁 Circuit • রেসিং ট্র্যাক',       line2: 'সাবধান! সামনে বাঁক — আস্তে চালান',   accent: '#f87171', offset: { x: 5, y: 0, z: 3 } },
            { respawn: 'altar',          line1: '⚠️ সিক্রেট এরিয়া (Altar)',        line2: 'ধীরে চালান • গোপন জায়গা',          accent: '#ef4444', offset: { x: -3, y: 0, z: 3 } },
            { respawn: 'timeMachine',    line1: '⏳ Time Machine (Secret)',        line2: 'রেট্রো গোপন এলাকা',                 accent: '#c084fc', offset: { x: 3, y: 0, z: 3 } },
        ]

        const postMat = new THREE.MeshBasicMaterial({ color: 0x2b2633 })

        for(const s of signs)
        {
            const respawn = this.game.respawns?.getByName?.(s.respawn)
            if(!respawn || !respawn.position)
                continue

            const boardGroup = new THREE.Group()
            const pos = respawn.position
            boardGroup.position.set(
                pos.x + s.offset.x,
                (pos.y || 0) + s.offset.y,
                pos.z + s.offset.z
            )

            // Post
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.14, 3.2, 8),
                postMat
            )
            post.position.y = 1.6
            boardGroup.add(post)

            // Canvas signboard texture
            const canvas = document.createElement('canvas')
            canvas.width = 768
            canvas.height = 256
            const ctx = canvas.getContext('2d')

            // Background
            ctx.fillStyle = '#181622'
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            // Border
            ctx.strokeStyle = s.accent
            ctx.lineWidth = 14
            ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20)

            // Text line 1
            ctx.fillStyle = '#ffffff'
            ctx.font = 'bold 46px "Nunito", "Segoe UI", sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(s.line1, canvas.width / 2, 95)

            // Text line 2
            ctx.fillStyle = s.accent
            ctx.font = 'bold 34px "Nunito", "Segoe UI", sans-serif'
            ctx.fillText(s.line2, canvas.width / 2, 175)

            const texture = new THREE.CanvasTexture(canvas)
            texture.colorSpace = THREE.SRGBColorSpace

            const boardMat = new THREE.MeshBasicMaterial({
                map: texture,
                side: THREE.DoubleSide
            })
            const board = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.8), boardMat)
            board.position.y = 3.6
            boardGroup.add(board)

            this.group.add(boardGroup)
        }

        if(this.game.scene)
            this.game.scene.add(this.group)
    }
}
