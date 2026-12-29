import { clamp } from 'three/src/math/MathUtils.js'
import { Game } from './Game.js'
import { WATER_BODIES } from './IliasWaterNames.js'

export class Map
{
    constructor()
    {
        this.game = Game.getInstance()

        this.initiated = false
        this.modal = this.game.modals.items.get('map')
        this.element = this.modal.element.querySelector('.js-map-container')

        this.setTrigger()
        this.setInputs()

        this.modal.events.on('open', () =>
        {
            if(!this.initiated)
                this.init()

            this.texture.update()
        })
    }

    init()
    {
        this.initiated = true
        
        this.setLocations()
        this.setWaterMarkers()
        this.setPlayer()
        this.setTexture()

        this.game.ticker.events.on('tick', () =>
        {
            this.update()
        }, 14)
    }

    setLocations()
    {
        this.locations = {}
        this.locations.items = [
            { name: 'Achievements', respawnName: 'achievements', offset: { x: 0, y: -0.01 } },
            { name: 'Altar', respawnName: 'altar', offset: { x: 0, y: -0.05 } },
            { name: 'Graphic<br />Design', respawnName: 'behindTheScene', offset: { x: 0.01, y: 0 } },
            { name: 'Video<br />Editing', respawnName: 'bowling', offset: { x: -0.11, y: 0.01 } },
            { name: 'Automation<br />/ AI', respawnName: 'career', offset: { x: 0, y: 0 }, worldPosition: { x: 15, y: 1.5, z: -59.5 } },
            { name: 'Circuit', respawnName: 'circuit', offset: { x: -0.08, y: -0.05 } },
            { name: 'Meta<br />Marketing', respawnName: 'cookie', offset: { x: -0.02, y: -0.01 } },
            { name: 'Apps', respawnName: 'lab', offset: { x: -0.03, y: 0 } },
            { name: 'Home', respawnName: 'landing', offset: { x: 0.02, y: 0 } },
            { name: 'Websites', respawnName: 'projects', offset: { x: 0, y: -0.02 } },
            { name: 'Social', respawnName: 'social', offset: { x: -0.01, y: -0.04 } },
            { name: 'Time Machine', respawnName: 'timeMachine', offset: { x: 0, y: 0 } },
        ]

        for(const item of this.locations.items)
        {
            const respawn = this.game.respawns.getByName(item.respawnName)
            const mapPosition = this.worldToMap(item.worldPosition ?? respawn.position)

            // HTML
            const html = /* html */`
                <div class="pin"></div>
                <div class="name-container">
                    <div class="name">${item.name}</div>
                </div>
            `

            const element = document.createElement('div')
            element.classList.add('location')
            element.setAttribute('role', 'button')
            element.setAttribute('tabindex', '0')
            element.setAttribute('aria-label', `Go to ${item.name.replace(/<br\s*\/?>/gi, ' ')}`)
            element.innerHTML = html
            element.style.left = `${(mapPosition.x + item.offset.x)* 100}%`
            element.style.top = `${(mapPosition.y + item.offset.y)* 100}%`
            element.style.zIndex = Math.round(mapPosition.y * 1000)
            
            this.element.append(element)

            element.style.cursor = 'pointer'
            const activateLocation = () =>
            {
                if(item.worldPosition)
                {
                    this.game.overlay.show(() =>
                    {
                        this.game.view.focusPoint.isTracking = true
                        this.game.physicalVehicle.moveTo(item.worldPosition, respawn.rotation)
                        this.game.player.state = this.game.player.constructor.STATE_DEFAULT
                        this.game.overlay.hide()
                    })
                }
                else
                {
                    this.game.player.respawn(item.respawnName, () =>
                    {
                        this.game.view.focusPoint.isTracking = true
                    })
                }
                this.game.modals.close()
            }
            element.addEventListener('click', activateLocation)
            element.addEventListener('keydown', (event) =>
            {
                if(event.key === 'Enter' || event.key === ' ')
                {
                    event.preventDefault()
                    activateLocation()
                }
            })
        }
    }

    setWaterMarkers()
    {
        this.waterMarkers = {}
        this.waterMarkers.items = []

        for(let i = 0; i < WATER_BODIES.length; i++)
        {
            const body = WATER_BODIES[i]
            const name = body.label.split(' • ')[0]
            const mapPosition = this.worldToMap({ x: body.x, z: body.z })
            const offset = body.mapOffset ?? { x: 0, y: 0 }
            const mapX = clamp(mapPosition.x + offset.x, 0.09, 0.91)
            const mapY = clamp(mapPosition.y + offset.y, 0.07, 0.93)

            const element = document.createElement('div')
            element.classList.add('water-marker')
            element.style.left = `${mapX * 100}%`
            element.style.top = `${mapY * 100}%`
            element.style.zIndex = Math.round(mapY * 1000) + 500
            element.style.setProperty('--water-accent', body.accent)
            element.style.setProperty('--twinkle-delay', `${i * 0.35}s`)
            element.setAttribute('title', body.label)

            element.innerHTML = /* html */`
                <div class="water-star" aria-hidden="true">★</div>
                <div class="water-label">${name}</div>
            `

            element.setAttribute('role', 'button')
            element.setAttribute('tabindex', '0')
            element.setAttribute('aria-label', `Go to ${body.label}`)
            const goToWater = () =>
            {
                const spawn = body.spawn ?? { x: body.x, z: body.z, rotation: 0 }
                const pos = { x: spawn.x, y: 2, z: spawn.z }
                const rotation = spawn.rotation ?? 0
                if(this.game.physicalVehicle?.moveTo)
                {
                    this.game.view.focusPoint.isTracking = false
                    this.game.physicalVehicle.moveTo(pos, rotation)
                    this.game.view.focusPoint.position.set(pos.x, pos.y, pos.z)
                    this.game.view.focusPoint.isTracking = true
                }
                this.game.modals.close()
            }
            element.addEventListener('click', goToWater)
            element.addEventListener('keydown', (event) =>
            {
                if(event.key === 'Enter' || event.key === ' ')
                {
                    event.preventDefault()
                    goToWater()
                }
            })

            const container = this.element.querySelector('.map-container') ?? this.element
            container.append(element)
            this.waterMarkers.items.push(element)
        }
    }
    
    setPlayer()
    {
        this.player = {}
        this.player.element = this.element.querySelector('.js-player')
        this.player.roundedPosition = { x: 0, y: 0 }
    }
    
    setTexture()
    {
        this.texture = {}
        this.texture.element = this.element.querySelector('.js-texture')
        this.texture.previousUrl = null

        this.texture.element.addEventListener('load', () =>
        {
            this.texture.element.classList.add('is-visible')
        })
        
        this.texture.update = () =>
        {
            const url = this.game.dayCycles.intervalEvents.get('night').inInterval ? '/ui/map/map-night.webp' : '/ui/map/map-day.webp'

            if(url !== this.texture.previousUrl)
            {
                this.texture.element.classList.remove('is-visible')
                this.texture.previousUrl = url
                this.texture.element.src = url
            }
            if(this.texture.element.complete)
            {
                this.texture.element.classList.add('is-visible')
            }
        }
    }

    setTrigger()
    {
        const element = this.game.domElement.querySelector('.js-map-trigger')
        if(!element)
            return
        
        element.addEventListener('click', () =>
        {
            this.game.modals.open('map')
        })
        element.addEventListener('keydown', (event) =>
        {
            if(event.key === 'Enter' || event.key === ' ')
            {
                event.preventDefault()
                this.game.modals.open('map')
            }
        })
    }

    setInputs()
    {
        // Inputs keyboard
        this.game.inputs.addActions([
            { name: 'map', categories: [ 'modal', 'menu', 'wandering' ], keys: [ 'Keyboard.m', 'Keyboard.KeyM' ] },
        ])
        this.game.inputs.events.on('map', (action) =>
        {
            if(action.active)
            {
                if(!this.modal.isOpen)
                    this.game.modals.open('map')
                else
                    this.game.modals.close()
            }
        })
    }

    worldToMap(coordinates)
    {
        let x = coordinates.x
        let y = typeof coordinates.z !== 'undefined' ? coordinates.z : coordinates.y

        x /= this.game.terrain.size
        y /= this.game.terrain.size

        x += 0.5
        y += 0.5

        x = clamp(x, 0, 1)
        y = clamp(y, 0, 1)

        return { x, y }
    }

    update()
    {
        if(!this.modal.isOpen)
            return

        const playerRoundedX = Math.round(this.game.player.position.x)
        const playerRoundedY = Math.round(this.game.player.position.z)

        if(playerRoundedX !== this.player.roundedPosition.x || playerRoundedY !== this.player.roundedPosition.y)
        {
            this.player.roundedPosition.x = playerRoundedX
            this.player.roundedPosition.y = playerRoundedY

            const playerCoordinates = this.worldToMap(this.player.roundedPosition)
            const x = Math.round(playerCoordinates.x * 1000) / 10
            const y = Math.round(playerCoordinates.y * 1000) / 10

            this.player.element.style.left = `${x}%`
            this.player.element.style.top = `${y}%`
            this.player.element.style.transform = `rotate(${-this.game.physicalVehicle.yRotation}rad)`
        }
    }
}