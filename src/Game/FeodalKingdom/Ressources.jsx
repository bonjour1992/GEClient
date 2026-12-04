
import React from "react";
import { Text } from "../../Component/Text";

/**
 * Codes utilisés par le composant Text pour afficher les ressources.
 * Les anciennes valeurs "metal" et "nourriture" restent acceptées
 * afin de ne pas casser les cartes déjà enregistrées.
 */
const RESOURCE_CODES = {
    bois: "bois",
    pierre: "pierre",
    or: "or",
    fer: "fer",
    metal: "fer",
    arme: "arme",
    nour: "nour",
    nourriture: "nour",
};

/**
 * Types de ressources disponibles dans les formulaires.
 */
export const TYPES_RESSOURCE = [
    { value: "bois", label: "Bois" },
    { value: "pierre", label: "Pierre" },
    { value: "or", label: "Or" },
    { value: "fer", label: "Fer" },
    { value: "arme", label: "Arme" },
    { value: "nour", label: "Nourriture" },
];


export function formatRessources(ressources = []) {
    return ressources
        .filter((item) => item && Number(item.quantite) > 0)
        .map((item) => {
            const code = RESOURCE_CODES[item.ressource];
            if (!code) return "";

            const quantity = Number(item.quantite);
            return `#${code}${quantity === 1 ? "" : `(${quantity})`}`;
        })
        .filter(Boolean)
        .join("");
}

export function RessourceText({ ressources = [], style = {} }) {
    return (
        <Text
            text={formatRessources(ressources)}
            style={style}
        />
    );
}

/**
 * Champ de production d'une face.
 *
 * Props :
 * - value : objet contenant le tableau `name`, ou tableau direct si name absent
 * - name : nom du champ dans value (défaut : "production")
 * - index : index de face si la production est stockée dans un tableau de faces
 * - onChange : convention projet (name, value, index)
 */
export function RessourceInput({
    value,
    name = "production",
    index,
    onChange,
    label = "Production",
}) {
    const rows = (
        index !== undefined
            ? value?.[name]?.[index]
            : value?.[name]
    ) || [];

    const update = (next) => onChange(name, next, index);

    const updateRow = (rowIndex, patch) => {
        update(
            rows.map((row, i) =>
                i === rowIndex
                    ? { ...row, ...patch }
                    : row
            )
        );
    };

    const addRow = () => {
        update([
            ...rows,
            { ressource: "bois", quantite: 1 },
        ]);
    };

    const removeRow = (rowIndex) => {
        update(rows.filter((_, i) => i !== rowIndex));
    };

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: 7,
                width: "100%",
            }}
        >
            {label && (
                <strong style={{ fontSize: 14 }}>
                    {label}
                </strong>
            )}

            {rows.map((row, rowIndex) => (
                <div
                    key={`${rowIndex}-${row.ressource}`}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "5px 7px",
                        border: "1px solid #ccc",
                        borderRadius: 6,
                    }}
                >

                    <select
                        value={
                            RESOURCE_CODES[row.ressource]
                            || row.ressource
                        }
                        onChange={(e) =>
                            updateRow(rowIndex, {
                                ressource: e.target.value,
                            })
                        }
                        style={{
                            flex: 1,
                            minWidth: 0,
                            padding: 5,
                        }}
                    >
                        {TYPES_RESSOURCE.map((resource) => (
                            <option
                                key={resource.value}
                                value={resource.value}
                            >
                                {resource.label}
                            </option>
                        ))}
                    </select>

                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={row.quantite ?? 1}
                        onChange={(e) =>
                            updateRow(rowIndex, {
                                quantite:
                                    e.target.value === ""
                                        ? ""
                                        : Number(e.target.value),
                            })
                        }
                        aria-label={`Quantité ${row.ressource}`}
                        style={{
                            width: 65,
                            padding: 5,
                        }}
                    />

                    <button
                        type="button"
                        onClick={() => removeRow(rowIndex)}
                        aria-label="Supprimer"
                    >
                        ×
                    </button>
                </div>
            ))}

            <button
                type="button"
                onClick={addRow}
                style={{ alignSelf: "flex-start" }}
            >
                + Ajouter une ressource
            </button>
        </div>
    );
}


