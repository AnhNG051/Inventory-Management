// All page scripts. Sections: effects, form validation, order lines, stock reasons, print button,
// page effects (flash messages, dashboard numbers, button springs, landscape depth).

// ---------- Effects: one canvas over the page draws short anime-style effects ----------
// burst = impact ring and speed lines, puff = smoke cloud, sfx = comic sound-effect word.
// Nothing is drawn when effects are switched off.
// effects are on unless switched off with the "Effects" button in the sidebar (PHP sets class="fx-off" on <html>)
const effectsOff = () => document.documentElement.classList.contains("fx-off");

const fx = (() => {
    let canvas = null;
    let ctx = null;
    let effects = [];

    // a spring from 0 to 1 that overshoots, then settles (used for the "pop" of words)
    const spring = (t) => 1 - Math.exp(-7 * t) * Math.cos(14 * t);
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    function resize() {
        const ratio = window.devicePixelRatio || 1;
        canvas.width = innerWidth * ratio;
        canvas.height = innerHeight * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function frame(now) {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        effects = effects.filter((effect) => {
            const t = (now - effect.start) / effect.duration;   // 0 -> 1 over the effect's life
            if (t >= 1) return false;
            if (t >= 0) {
                ctx.save();
                effect.draw(ctx, t);
                ctx.restore();
            }
            return true;
        });
        if (effects.length) requestAnimationFrame(frame);
    }

    function add(duration, draw, delay = 0) {
        if (effectsOff()) return;
        if (!canvas) {   // the canvas is only made the first time an effect plays
            canvas = document.createElement("canvas");
            canvas.className = "fx-canvas";
            canvas.setAttribute("aria-hidden", "true");
            document.body.appendChild(canvas);
            ctx = canvas.getContext("2d");
            resize();
            window.addEventListener("resize", resize);
        }
        if (!effects.length) requestAnimationFrame(frame);
        effects.push({ start: performance.now() + delay, duration, draw });
    }

    // impact: a ring that grows, and speed lines that fly outward
    function burst(x, y, color = "#f4b63d", size = 1) {
        const rays = 12;
        const turn = Math.random() * Math.PI;
        add(480, (c, t) => {
            const e = easeOut(t);
            c.translate(x, y);
            c.scale(size, size);
            c.globalAlpha = 1 - t * t;
            c.strokeStyle = color;
            c.lineWidth = 5 * (1 - t) + 0.5;
            c.beginPath();
            c.arc(0, 0, 8 + 46 * e, 0, Math.PI * 2);
            c.stroke();
            c.lineCap = "round";
            for (let i = 0; i < rays; i++) {
                const angle = turn + (i / rays) * Math.PI * 2;
                const inner = 18 + 52 * e;
                const outer = inner + 22 * (1 - t) + 4;
                c.strokeStyle = i % 2 ? color : "#17324d";
                c.lineWidth = 4 * (1 - t) + 0.5;
                c.beginPath();
                c.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
                c.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
                c.stroke();
            }
        });
    }

    // smoke: a few round blobs that swell, rise and fade
    function puff(x, y) {
        const blobs = Array.from({ length: 7 }, (_, i) => ({
            angle: (i / 7) * Math.PI * 2 + Math.random() * 0.6,
            distance: 8 + Math.random() * 14,
            radius: 7 + Math.random() * 7,
        }));
        add(650, (c, t) => {
            const e = easeOut(t);
            c.translate(x, y - 16 * e);
            c.globalAlpha = 0.9 * (1 - t);
            // outline pass first, fill pass on top: the cloud gets one outline around the outside
            [["#9aa8b5", 3], ["#eef2f5", 0]].forEach(([color, grow]) => {
                c.fillStyle = color;
                blobs.forEach((b) => {
                    const d = b.distance * (0.4 + e);
                    c.beginPath();
                    c.arc(Math.cos(b.angle) * d, Math.sin(b.angle) * d * 0.7, b.radius * (0.5 + e) + grow, 0, Math.PI * 2);
                    c.fill();
                });
            });
        });
    }

    // sound effect: a tilted, outlined word that springs in, floats up a little and fades
    function sfx(x, y, text, color = "#f4b63d", size = 30) {
        const tilt = ((Math.random() * 8 - 10) * Math.PI) / 180;
        add(1100, (c, t) => {
            const scale = Math.max(spring(Math.min(t * 1.7, 1)), 0.01);
            c.translate(x, y - 12 * t);
            c.rotate(tilt);
            c.scale(scale, scale);
            c.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
            c.font = `italic 900 ${size}px Impact, "Arial Black", "Segoe UI", sans-serif`;
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.lineJoin = "round";
            c.lineWidth = size / 4;
            c.strokeStyle = "#17324d";
            c.fillStyle = "#17324d";
            c.strokeText(text, 3, 4);   // drop shadow
            c.fillText(text, 3, 4);
            c.strokeText(text, 0, 0);   // outline
            c.fillStyle = color;
            c.fillText(text, 0, 0);
        });
    }

    return { burst, puff, sfx, add };
})();

// middle of an element on the screen
function centerOf(element) {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

// ---------- Form validation ----------
// Applies to every form with the "validate" class. Rules come from the field attributes:
// required, minlength, maxlength, pattern, min, max, step, type="email", data-match,
// data-rule="password", data-label.

function getErrorBox(field) {
    let box = field.nextElementSibling;
    if (!box || !box.classList.contains("error")) {
        box = document.createElement("span");
        box.className = "error";
        field.insertAdjacentElement("afterend", box);
    }
    return box;
}

// returns an error message, or "" when the value is fine
function getMessage(field) {
    const value = field.value.trim();
    const label = field.dataset.label || field.name;

    if (value === "") {
        return field.required ? label + " is required" : "";
    }
    const min = field.getAttribute("minlength");
    const max = field.getAttribute("maxlength");
    if (min && value.length < Number(min)) return label + " must be at least " + min + " characters";
    if (max && value.length > Number(max)) return label + " must be at most " + max + " characters";

    const pattern = field.getAttribute("pattern");
    if (pattern && !new RegExp("^(?:" + pattern + ")$").test(value)) {
        return field.dataset.message || label + " has an invalid format";
    }
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Enter a valid email address";
    }
    if (field.type === "number") {
        const number = Number(value);
        if (isNaN(number)) return label + " must be a number";
        if (field.getAttribute("step") === "1" && !Number.isInteger(number)) return label + " must be a whole number";
        if (field.min !== "" && number < Number(field.min)) return label + " must be at least " + field.min;
        if (field.max !== "" && number > Number(field.max)) return label + " must be at most " + field.max;
    }
    if (field.dataset.rule === "password") {
        const strong = /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value);
        if (value.length < 8 || !strong) return "Password needs 8+ characters with uppercase, lowercase and a number";
    }
    if (field.dataset.match && value !== document.querySelector(field.dataset.match).value) {
        return "Passwords do not match";
    }
    return "";
}

// show or clear the message beside the field; returns true when valid
function checkField(field) {
    const message = getMessage(field);
    getErrorBox(field).textContent = message;
    field.classList.toggle("invalid", message !== "");
    return message === "";
}

document.querySelectorAll("form.validate").forEach((form) => {
    // fields are looked up when needed, so rows added later (order lines) are checked too
    const selector = "input:not([type=hidden]):not([type=checkbox]), select, textarea";

    form.addEventListener("focusout", (event) => {
        if (event.target.matches(selector)) checkField(event.target);
    });
    form.addEventListener("input", (event) => {
        if (event.target.matches(selector) && event.target.classList.contains("invalid")) checkField(event.target);
    });

    form.addEventListener("submit", (event) => {
        let firstBad = null;
        form.querySelectorAll(selector).forEach((field) => {
            if (!checkField(field) && !firstBad) firstBad = field;
        });
        if (firstBad) {
            event.preventDefault();
            firstBad.focus();
        }
    });
});

// ask before deleting
document.querySelectorAll("form.confirm-delete").forEach((form) => {
    form.addEventListener("submit", (event) => {
        if (!confirm("Delete this record? This cannot be undone.")) {
            event.preventDefault();
        } else {
            const spot = centerOf(form);
            fx.puff(spot.x, spot.y);
        }
    });
});

// ask before actions that carry their own question, e.g. <form data-confirm="Reset this password?">
document.querySelectorAll("form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        if (!confirm(form.dataset.confirm)) event.preventDefault();
    });
});

// ---------- Order lines (add/remove lines, fill the price, show totals) ----------
const money = (n) => "$" + n.toFixed(2);

const lines = document.getElementById("lines");
if (lines) {
    const template = document.getElementById("line-template");

    function updateTotals() {
        let total = 0;
        lines.querySelectorAll("tr.line").forEach((row) => {
            const qty = parseFloat(row.querySelector(".line-qty").value) || 0;
            const price = parseFloat(row.querySelector(".line-price").value) || 0;
            row.querySelector(".line-total").textContent = money(qty * price);
            total += qty * price;
        });
        document.getElementById("order-total").textContent = money(total);
    }

    document.getElementById("add-line").addEventListener("click", (event) => {
        lines.appendChild(template.content.cloneNode(true));
        const row = lines.lastElementChild;
        row.classList.add("line-new");   // flashes yellow (CSS)
        row.querySelector("select").focus();
        const spot = centerOf(event.currentTarget);
        fx.sfx(spot.x + 60, spot.y - 14, "+1", "#f4b63d", 24);
    });

    lines.addEventListener("click", (event) => {
        if (!event.target.classList.contains("remove-line")) return;
        const row = event.target.closest("tr");
        const spot = centerOf(row);
        fx.puff(spot.x, spot.y);
        fx.sfx(spot.x, spot.y - 18, "POOF", "#e4e9ee", 22);
        if (lines.querySelectorAll("tr.line").length > 1) {
            row.remove();
        } else {   // keep one empty row
            row.querySelectorAll("input").forEach((input) => (input.value = ""));
            row.querySelector("select").value = "";
        }
        updateTotals();
    });

    // choosing a product fills in its cost or price
    lines.addEventListener("change", (event) => {
        if (!event.target.classList.contains("line-product")) return;
        const option = event.target.selectedOptions[0];
        const price = event.target.closest("tr").querySelector(".line-price");
        price.value = option && option.dataset.price ? option.dataset.price : "";
        updateTotals();
    });

    lines.addEventListener("input", updateTotals);
    updateTotals();
}

// ---------- Stock page: only show reasons that fit Stock In / Stock Out ----------
const typeSelect = document.getElementById("type");
const reasonSelect = document.getElementById("reason");
if (typeSelect && reasonSelect) {
    function showReasons() {
        let chosenIsHidden = false;
        reasonSelect.querySelectorAll("option[data-type]").forEach((option) => {
            const show = option.dataset.type.split(" ").includes(typeSelect.value);
            option.hidden = !show;
            option.disabled = !show;
            if (!show && option.selected) chosenIsHidden = true;
        });
        if (chosenIsHidden) reasonSelect.value = "";
    }
    typeSelect.addEventListener("change", showReasons);
    showReasons();
}

// ---------- Print button (inline onclick is blocked by the page security policy) ----------
document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
});

// ---------- Buttons: squash while pressed, spring back on release, burst where clicked ----------
// Every button and button-styled link does this:
//   press and hold  -> the button squashes (wider and flatter)
//   release / click -> it springs back with a wobble (taller, wider, settle)
//   at the same time -> an impact burst: big yellow on main buttons, small blue on the others
document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".btn, button");
    if (!button || effectsOff()) return;
    button.classList.add("squash");
    button.addEventListener("pointerleave", () => button.classList.remove("squash"), { once: true });
});
["pointerup", "pointercancel"].forEach((name) => {
    document.addEventListener(name, () => {
        document.querySelectorAll(".squash").forEach((b) => b.classList.remove("squash"));
    });
});
document.addEventListener("click", (event) => {
    const button = event.target.closest(".btn, button");
    if (!button || effectsOff()) return;
    button.classList.remove("squash", "boing");
    void button.offsetWidth;   // restart the animation if it is still running
    button.classList.add("boing");
    // burst where it was clicked (keyboard: the middle of the button)
    const spot = event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : centerOf(button);
    if (button.matches(".light, .small, .danger, .sidebar *")) fx.burst(spot.x, spot.y, "#1f5f99", 0.55);
    else fx.burst(spot.x, spot.y);
});
document.addEventListener("animationend", (event) => {
    if (event.animationName === "boing") event.target.classList.remove("boing");
});

// Buttons that open another page wait a moment (about a quarter second), so the spring and burst can
// be seen before the page changes. Form checks and "Are you sure?" questions still run first.
const FX_DELAY = 260;
document.addEventListener("submit", (event) => {
    const form = event.target;
    if (event.defaultPrevented || effectsOff() || form.dataset.sending) return;
    event.preventDefault();
    form.dataset.sending = "1";   // also stops a double click from sending the form twice
    const button = event.submitter;
    if (button && button.name) {   // keep which button was pressed (e.g. "Save as Draft" vs "Mark as Ordered")
        const keep = document.createElement("input");
        keep.type = "hidden";
        keep.name = button.name;
        keep.value = button.value;
        form.appendChild(keep);
    }
    setTimeout(() => HTMLFormElement.prototype.submit.call(form), FX_DELAY);
});
document.addEventListener("click", (event) => {
    const link = event.target.closest("a.btn");
    if (!link || event.defaultPrevented || effectsOff() || event.button !== 0 || link.target
        || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setTimeout(() => { window.location.href = link.href; }, FX_DELAY);
});
// coming back with the browser's Back button: allow the form to be sent again
window.addEventListener("pageshow", () => {
    document.querySelectorAll("form[data-sending]").forEach((form) => delete form.dataset.sending);
});

// ---------- "Effects: On/Off" button in the sidebar (remembered for a year in the "fx" cookie) ----------
const fxToggle = document.querySelector("[data-fx-toggle]");
if (fxToggle) {
    fxToggle.addEventListener("click", () => {
        const off = !effectsOff();
        document.documentElement.classList.toggle("fx-off", off);
        document.cookie = "fx=" + (off ? "off" : "on") + "; path=/; max-age=31536000; SameSite=Lax";
        fxToggle.setAttribute("aria-pressed", off ? "false" : "true");
        fxToggle.querySelector("span").textContent = "Effects: " + (off ? "Off" : "On");
        if (!off) {   // show that they are back
            const spot = centerOf(fxToggle);
            fx.sfx(spot.x + 40, spot.y - 24, "ON!", "#f4b63d", 24);
        }
    });
}

// ---------- Flash message: a sound-effect word that fits what just happened ----------
const flashBox = document.querySelector(".alert");
if (flashBox) {
    const isError = flashBox.classList.contains("error");
    const words = [
        [/deleted/i, "POOF!"], [/logged out/i, "BYE!"], [/received/i, "STOCKED!"], [/completed/i, "DONE!"],
        [/cancel/i, "SNIP!"], [/archived/i, "TUCKED!"], [/restored|enabled|unlocked/i, "BACK!"],
        [/disabled/i, "ZAP!"], [/temporary/i, "RESET!"], [/password/i, "SECURE!"], [/ordered/i, "SENT!"],
        [/created|added/i, "NEW!"], [/saved|updated/i, "SAVED!"],
    ];
    const match = words.find(([pattern]) => pattern.test(flashBox.textContent));
    const word = isError ? "OOPS!" : (match ? match[1] : "NICE!");
    const box = flashBox.getBoundingClientRect();
    const x = Math.min(box.right - 70, innerWidth - 90);
    const y = box.top + box.height / 2;
    if (!isError) fx.burst(x, y, "#2e7d5b");
    fx.sfx(x, y, word, isError ? "#ff9b8a" : "#f4b63d");
}

// ---------- Dashboard: numbers count up, then pop ----------
document.querySelectorAll(".stat strong").forEach((number, index) => {
    if (effectsOff()) return;
    const text = number.textContent.trim();
    const target = parseFloat(text.replace(/[$,]/g, ""));
    if (isNaN(target)) return;
    const prefix = text.startsWith("$") ? "$" : "";
    const decimals = text.includes(".") ? 2 : 0;
    const format = (n) => prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const duration = 900;
    const start = performance.now() + index * 90;   // tiles start one after another

    let done = false;
    function finish() {
        if (done) return;
        done = true;
        number.textContent = text;   // end on the exact text from the server
        number.closest(".stat").classList.add("pop");
    }
    function step(now) {
        if (done) return;
        const t = Math.min(Math.max((now - start) / duration, 0), 1);
        number.textContent = format(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
        else finish();
    }
    number.textContent = format(0);
    requestAnimationFrame(step);
    // safety net: if animation frames are paused (for example a background tab), still show the real number
    setTimeout(finish, duration + index * 90 + 400);
});

// ---------- Landscape: layers follow the mouse a little (near ones more), so it looks deep ----------
document.querySelectorAll(".hero, .auth-scene").forEach((holder) => {
    if (effectsOff()) return;
    const layers = holder.querySelectorAll(".layer");
    holder.addEventListener("pointermove", (event) => {
        const box = holder.getBoundingClientRect();
        const dx = (event.clientX - box.left) / box.width - 0.5;
        const dy = (event.clientY - box.top) / box.height - 0.5;
        layers.forEach((layer) => {
            const depth = Number(layer.dataset.depth);
            layer.style.transform = `translate(${-dx * depth * 24}px, ${-dy * depth * 6}px)`;
        });
    });
    holder.addEventListener("pointerleave", () => layers.forEach((layer) => (layer.style.transform = "")));
});
