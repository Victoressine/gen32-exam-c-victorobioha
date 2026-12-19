// Format price to two decimal places
export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}

// Calculate the total price of the basket
export function basketTotal(basket) {
    return basket.reduce(
        (sum, line) => sum + line.bread.price * line.pieces,
        0
    );
}

// Search for bread, ignoring capitals and extra spaces
export function filterBread(list, text) {
    return list.filter((bread) =>
        bread.name.toLowerCase().includes(text.trim().toLowerCase())
    );
}