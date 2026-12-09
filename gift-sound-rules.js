function giftSoundMode(rule) {
    if (["all", "specific", "coins"].includes(rule.giftMode)) return rule.giftMode;
    return String(rule.gift || "").trim() ? "specific" : "all";
}

function isGeneralSoundAlert(rule, trigger) {
    return rule.trigger === trigger && (trigger !== "gift" || giftSoundMode(rule) === "all");
}

function selectGiftSoundAlert(rules, giftName, unitCoins) {
    const normalize = value => String(value || "").trim().toLowerCase();
    const name = normalize(giftName);
    const value = Number(unitCoins);
    const playable = (Array.isArray(rules) ? rules : [])
        .filter(rule => rule?.enabled && rule.trigger === "gift" && typeof rule.sound === "string" && rule.sound.trim());
    const specific = playable.find(rule =>
        giftSoundMode(rule) === "specific" && name && normalize(rule.gift) === name);
    if (specific) return specific;

    if (Number.isSafeInteger(value) && value > 0) {
        const range = playable.find(rule => {
            if (giftSoundMode(rule) !== "coins") return false;
            const min = Number(rule.giftMinCoins);
            const openEnded = rule.giftMaxCoins == null || rule.giftMaxCoins === "";
            const max = openEnded ? Infinity : Number(rule.giftMaxCoins);
            return Number.isSafeInteger(min) && min > 0 &&
                (openEnded || Number.isSafeInteger(max)) &&
                max >= min && value >= min && value <= max;
        });
        if (range) return range;
    }

    return playable.find(rule => giftSoundMode(rule) === "all");
}

module.exports = { selectGiftSoundAlert, isGeneralSoundAlert };
