import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterBread } from "./utils";

export function BreadCard({ bread, onAdd, onDelete }) {
    return (
        <li className="card rounded-lg p-4 shadow-md">
            <h3>{bread.name}</h3>
            <p>{formatPrice(bread.price)}</p>
            <span>{bread.status}</span>

            {!bread.inStock && <span>Sold out</span>}

            <div>
                <button
                    onClick={() => onAdd(bread)}
                    disabled={!bread.inStock}
                >
                    Add to basket
                </button>

                <button
                    aria-label={"Delete " + bread.name}
                    onClick={() => onDelete(bread)}
                >
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [bread, setBread] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError("");

            try {
                const data = await api.getBread();
                setBread(data);
            } catch (err) {
                setError("Could not load bread");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [api]);

    function addToBasket(item) {
        if (!item.inStock) return;

        setBasket((previous) => {
            const existing = previous.find(
                (line) => line.bread._id === item._id
            );

            if (existing) {
                return previous.map((line) =>
                    line.bread._id === item._id
                        ? { ...line, pieces: line.pieces + 1 }
                        : line
                );
            }

            return [...previous, { bread: item, pieces: 1 }];
        });
    }

    async function addBread(event) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) return;

        try {
            const created = await api.addBread({
                name: trimmedName,
                price: Number(price),
            });

            setBread((previous) => [created, ...previous]);
            setName("");
            setPrice("");
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteBread(item) {
        try {
            await api.removeBread(item._id);

            setBread((previous) =>
                previous.filter((b) => b._id !== item._id)
            );

            setBasket((previous) =>
                previous.filter(
                    (line) => line.bread._id !== item._id
                )
            );
        } catch (err) {
            setError(err.message);
        }
    }

    const visible = filterBread(bread, search);

    return (
        <div className="p-4">
            <h1>Takoradi Bread House</h1>

            <form onSubmit={addBread}>
                <label htmlFor="bread-name">Bread name</label>
                <input
                    id="bread-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <label htmlFor="bread-price">Price</label>
                <input
                    id="bread-price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                />

                <button type="submit">Add bread</button>
            </form>

            <div>
                <label htmlFor="search">Search bread</label>
                <input
                    id="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {error && <p role="alert">{error}</p>}

            {loading && <p>Loading...</p>}

            {!loading && !error && visible.length === 0 && (
                <p>No bread matches your search.</p>
            )}

            <ul
                id="bread"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
                {visible.map((item) => (
                    <BreadCard
                        key={item._id}
                        bread={item}
                        onAdd={addToBasket}
                        onDelete={deleteBread}
                    />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>

                {basket.length === 0 && (
                    <p>Your basket is empty.</p>
                )}

                <ul>
                    {basket.map((line) => (
                        <li key={line.bread._id}>
                            {line.bread.name} x {line.pieces} pc
                        </li>
                    ))}
                </ul>

                <p>Total: {formatPrice(basketTotal(basket))}</p>

                <button onClick={() => setBasket([])}>
                    Clear basket
                </button>
            </section>
        </div>
    );
}