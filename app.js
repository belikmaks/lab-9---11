const StatsLogger = {
    printStats() {
        console.log(`[System]: Герой ${this.name} має ${this.health} HP.`);
    }
};

class Character {
    #hp;

    constructor(name, maxHp, power) {
        this.name = name;
        this.maxHp = maxHp;
        this.power = power;
        this.#hp = maxHp;
    }

    get health() { return this.#hp; }

    takeDamage(amount) {
        this.#hp = Math.max(0, this.#hp - amount);
    }

    heal(amount) {
        this.#hp = Math.min(this.maxHp, this.#hp + amount);
    }

    useSpecial() {
        return "Дія не визначена";
    }
}

Object.assign(Character.prototype, StatsLogger);

class Warrior extends Character {
    constructor(name, maxHp, power, stamina) {
        super(name, maxHp, power);
        this.stamina = stamina;
    }
    useSpecial() {
        if (this.stamina >= 10) {
            this.stamina -= 10;
            return `Використав Battle Cry! Стаміна: ${this.stamina}`;
        }
        return "Недостатньо стаміни!";
    }
}

class Mage extends Character {
    constructor(name, maxHp, power, mana) {
        super(name, maxHp, power);
        this.mana = mana;
    }
    useSpecial() {
        if (this.mana >= 20) {
            this.mana -= 20;
            return `Створив заклинання! Мана: ${this.mana}`;
        }
        return "Недостатньо мани!";
    }
}

class Archer extends Character {
    constructor(name, maxHp, power, arrows) {
        super(name, maxHp, power);
        this.arrows = arrows;
    }
    useSpecial() {
        if (this.arrows > 0) {
            this.arrows -= 1;
            return `Випустив стрілу! Стріл: ${this.arrows}`;
        }
        return "Стріли закінчилися!";
    }
}

class CharacterFactory {
    static create(data) {
        switch (data.type) {
            case 'warrior': return new Warrior(data.name, data.maxHp, data.power, data.special);
            case 'mage': return new Mage(data.name, data.maxHp, data.power, data.special);
            case 'archer': return new Archer(data.name, data.maxHp, data.power, data.special);
            default: return null;
        }
    }
}

class SquadManager {
    #members = [];

    async loadHeroes(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Помилка завантаження");
            const data = await response.json();
            data.forEach(d => {
                const hero = CharacterFactory.create(d);
                if (hero) this.#members.push(hero);
            });
            this.renderAll();
        } catch (e) {
            document.getElementById('squad-container').innerHTML = `<p style="color:red">Помилка: ${e.message}</p>`;
        }
    }

    renderAll() {
        const container = document.getElementById('squad-container');
        container.innerHTML = '';
        this.#members.forEach((hero, i) => {
            let specLabel = hero instanceof Warrior ? 'Stamina' : hero instanceof Mage ? 'Mana' : 'Arrows';
            let specVal = hero instanceof Warrior ? hero.stamina : hero instanceof Mage ? hero.mana : hero.arrows;
            
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3>${hero.name}</h3>
                <p>Тип: ${hero.constructor.name}</p>
                <p>HP: <span id="hp-${i}">${hero.health}</span> / ${hero.maxHp}</p>
                <p>${specLabel}: <span id="spec-${i}">${specVal}</span></p>
                <div class="actions">
                    <button onclick="squad.attack(${i})">Attack</button>
                    <button onclick="squad.heal(${i})">Heal</button>
                    <button onclick="squad.special(${i})">Special</button>
                </div>
                <div class="log" id="log-${i}"></div>
            `;
            container.appendChild(card);
        });
    }

    attack(i) {
        this.#members[i].takeDamage(10);
        this.update(i);
    }

    heal(i) {
        this.#members[i].heal(10);
        this.update(i);
    }

    special(i) {
        const msg = this.#members[i].useSpecial();
        this.#members[i].printStats();
        document.getElementById(`log-${i}`).innerText = msg;
        this.update(i);
    }

    update(i) {
        const hero = this.#members[i];
        document.getElementById(`hp-${i}`).innerText = hero.health;
        let specVal = hero instanceof Warrior ? hero.stamina : hero instanceof Mage ? hero.mana : hero.arrows;
        document.getElementById(`spec-${i}`).innerText = specVal;
    }
}

const squad = new SquadManager();
squad.loadHeroes('heroes.json');