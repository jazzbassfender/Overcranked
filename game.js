kaplay({
    width: 480,
    height: 480,
    background: [26, 28, 44],
    crisp: true,
    letterbox: true,
})

loadFont("press", "pressstart.ttf")
loadSprite("guy", "guy.png")
loadSprite("mine", "mine.png")
loadSprite("tile", "tile.png")
loadSprite("heart", "heart.png")

const yellow = [255, 205, 117]
const blue = [127, 196, 255]
const green = [167, 240, 112]
const red = [233, 69, 96]

function label(str, size, extra) {
    return text(str, Object.assign({ font: "press", size: size }, extra || {}))
}

function blink(obj) {
    obj.onUpdate(() => obj.opacity = wave(0.2, 1, time() * 5))
}

function makeFloor() {
    for (let x = 0; x < width(); x += 48) {
        for (let y = 0; y < height(); y += 48) {
            add([sprite("tile"), pos(x, y), scale(3), z(-10)])
        }
    }
}

scene("menu", () => {
    makeFloor()
    add([label("OVERCRANKED", 30), pos(center().x, 150), anchor("center"), color(...yellow)])
    add([label("crank it to eleven", 15), pos(center().x, 205), anchor("center"), color(...blue)])
    add([label("arrows or wasd to move\ndodge every mine", 12, { align: "center", lineSpacing: 10 }), pos(center().x, 285), anchor("center"), color(120, 140, 160)])
    blink(add([label("press space to start", 14), pos(center().x, 375), anchor("center"), color(...green)]))

    onKeyPress(["space", "enter"], () => go("game"))
})

scene("game", () => {
    makeFloor()

    let level = 1
    let timer = 0
    let nextMine = 0.7
    let iframes = 0
    let lives = 3
    let dead = false

    const guy = add([sprite("guy"), pos(center()), anchor("center"), area({ scale: 0.55 }), scale(3), z(1)])

    const clock = add([label("0.0", 15), pos(10, 12), color(...blue), z(5)])
    const crank = add([label("crank 1 / 11", 15), pos(width() - 10, 12), anchor("topright"), color(...green), z(5)])

    let hearts = []
    function refreshHearts() {
        hearts.forEach(destroy)
        hearts = []
        for (let i = 0; i < lives; i++) {
            hearts.push(add([sprite("heart"), pos(42 + i * 40, 52), anchor("center"), scale(2), z(5)]))
        }
    }
    refreshHearts()

    function throwMine() {
        const edges = [
            vec2(rand(0, width()), -24),
            vec2(width() + 24, rand(0, height())),
            vec2(rand(0, width()), height() + 24),
            vec2(-24, rand(0, height())),
        ]
        const from = choose(edges)
        const aim = guy.pos.add(rand(-40, 40), rand(-40, 40))

        const m = add([
            sprite("mine"),
            pos(from),
            anchor("center"),
            area({ scale: 0.5 }),
            scale(3),
            rotate(0),
            move(aim.sub(from).unit(), 85 + level * 18),
            offscreen({ destroy: true, distance: 40 }),
            z(1),
            "mine",
        ])

        const spin = rand(150, 320) * choose([1, -1])
        m.onUpdate(() => m.angle += spin * dt())
    }

    function gameOver() {
        dead = true
        shake(16)
        addKaboom(guy.pos)
        destroy(guy)
        hearts.forEach(destroy)

        add([label("OVERLOAD", 30), pos(center().x, 190), anchor("center"), color(...red), z(7)])
        add([label("you lasted " + timer.toFixed(1) + "s", 14), pos(center().x, 250), anchor("center"), color(...yellow), z(7)])
        blink(add([label("press space to retry", 13), pos(center().x, 310), anchor("center"), color(...green), z(7)]))

        wait(0.4, () => onKeyPress(["space", "enter"], () => go("game")))
    }

    guy.onCollide("mine", (m) => {
        if (dead || iframes > 0) return
        destroy(m)
        lives--
        iframes = 1.3
        shake(9)
        refreshHearts()
        if (lives <= 0) gameOver()
    })

    onUpdate(() => {
        if (dead) return

        timer += dt()
        clock.text = timer.toFixed(1)

        const step = Math.min(11, 1 + Math.floor(timer / 8))
        if (step !== level) {
            level = step
            crank.text = "crank " + level + " / 11"
            crank.color = level >= 9 ? rgb(...red) : level >= 6 ? rgb(...yellow) : rgb(...green)
            shake(6)
            const pop = add([label(level >= 11 ? "OVERCRANKED!" : "faster!", 24), pos(center()), anchor("center"), color(...yellow), opacity(1), z(6)])
            pop.onUpdate(() => {
                pop.opacity -= dt() * 1.5
                pop.pos.y -= dt() * 20
                if (pop.opacity <= 0) destroy(pop)
            })
        }

        if (iframes > 0) {
            iframes -= dt()
            guy.opacity = wave(0.3, 1, time() * 25)
        } else {
            guy.opacity = 1
        }

        let dx = 0, dy = 0
        if (isKeyDown("left") || isKeyDown("a")) dx--
        if (isKeyDown("right") || isKeyDown("d")) dx++
        if (isKeyDown("up") || isKeyDown("w")) dy--
        if (isKeyDown("down") || isKeyDown("s")) dy++
        if (dx || dy) guy.move(vec2(dx, dy).unit().scale(240))
        guy.pos.x = clamp(guy.pos.x, 20, width() - 20)
        guy.pos.y = clamp(guy.pos.y, 20, height() - 20)

        nextMine -= dt()
        if (nextMine <= 0) {
            throwMine()
            if (level >= 6) throwMine()
            if (level >= 10) throwMine()
            nextMine = Math.max(0.18, 0.9 - level * 0.055)
        }
    })
})

go("menu")
