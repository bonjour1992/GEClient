import React from "react";
import { ElementContent } from "../../lib/datatype";
import FormBase from "../../Input/FormBase";
import { TextInput } from "../../Input/TextInput";
import { NumberInput } from "../../Input/NumberInput";
import { EditorInput } from "../../Input/EditorInput";
import { ImagePicker } from "../../Input/ImagePicker";
import FreeTagInput from "../../Input/FreeTagInput";
import { RessourceInput,RessourceText } from "./Ressources";
import { PokerPo } from "../../Component/Size";
import { pub } from "../../lib/fetch";
import { Text } from "../../Component/Text";
import { EnumInput } from "../../Input/EnumInput";

const FACE_LABELS = [
    "Recto haut",
    "Recto bas (à l'envers)",
    "Verso haut",
    "Verso bas (à l'envers)",
];

const FACE_KEYS = ["rectoHaut", "rectoBas", "versoHaut", "versoBas"];
const ACTION_KEYS = ["centraleHaut", "centraleBas", "bas", "droite", "basGauche"];
const ACTION_LABELS = [
    "Centrale haute",
    "Centrale basse",
    "En bas",
    "À droite",
    "En bas à gauche",
];

const ACTION_TYPES = [
    { value: "obligatoire", label: "Obligatoire", color: "#c62828" },
    { value: "gratuite", label: "Gratuite", color: "#2e8b57" },
    { value: "principale", label: "Principale", color: "#ffffff" },
];

const ACTION_ENUM = {
    obligatoire: "Obligatoire",
    gratuite: "Gratuite",
    principale: "Principale",
};

function emptyActions() {
    return ACTION_KEYS.map(() => ({ type: "", texte: "" }));
}

function emptyFaceActions() {
    return [emptyActions(), emptyActions(), emptyActions(), emptyActions()];
}

export class CarteContent extends ElementContent {
    numero = 1;

    // Ordre fixe : recto haut, recto bas, verso haut, verso bas.
    // Les faces 1 et 3 sont les faces hautes obligatoires de chaque côté.
    facesActives = [true, false, false, false];
    noms = ["", "", "", ""];
    images = ["", "", "", ""];
    tags = [[], [], [], []];
    production = [[], [], [], []];
    actions = emptyFaceActions();
}

function faceExists(content, index) {
    return Boolean(content?.facesActives?.[index]);
}

function FaceDisplay({ content, index, height, showNumber = false }) {
    const actions = content.actions?.[index] || emptyActions();
    const activeActions = actions
        .map((action, actionIndex) => ({ ...action, actionIndex }))
        .filter((action) => action.type && action.type !== "aucun" && action.texte);

    const imagePath = content.images?.[index];
    const isInverted = index === 1 || index === 3;

    const actionPositions = {
        0: { top: "34%", left: "50%", transform: "translateX(-50%)" },
        1: { top: "56%", left: "50%", transform: "translateX(-50%)" },
        2: { bottom: 4, left: "50%", transform: "translateX(-50%)" },
        3: { top: "50%", right: 3, transform: "translateY(-50%) rotate(90deg)", maxWidth: `${Math.max(50, height * 0.62)}px` },
        4: { bottom: 4, left: 4 },
    };

    return (
        <div style={{
            height,
            width: "100%",
            minHeight: 0,
            boxSizing: "border-box",
            position: "relative",
            overflow: "hidden",
            background: "#111",
            color: "#f5f0e6",
            transform: isInverted ? "rotate(180deg)" : undefined,
        }}>
            {/* L'illustration couvre toute la face ; les informations sont superposées. */}
            {imagePath && (
                <img
                    src={pub + imagePath}
                    alt={content.noms?.[index] || ""}
                    draggable={false}
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center",
                    }}
                />
            )}

            {showNumber && (
                <div style={{
                    position: "absolute", top: 3, left: 4,
                    fontWeight: 800, fontSize: 13, zIndex: 2,
                    padding: "1px 4px", borderRadius: 4,
                    color: "#fff", background: "rgba(0,0,0,.62)",
                }}>
                    {content.numero}
                </div>
            )}

            {!!content.noms?.[index] && (
                <div style={{
                    position: "absolute", top: 3, left: showNumber ? 29 : 4, right: 4,
                    textAlign: "center", fontWeight: 700, fontSize: 9,
                    lineHeight: "11px", padding: "2px 4px",
                    borderRadius: 4, background: "rgba(0,0,0,.58)",
                    color: "#fff", zIndex: 2,
                    overflow: "hidden", maxHeight: 15,
                }}>
                    {content.noms[index]}
                </div>
            )}

            {!!content.tags?.[index]?.length && (
                <div style={{
                    position: "absolute", top: 19, left: 3, right: 3,
                    display: "flex", flexWrap: "wrap", gap: 2, zIndex: 2,
                    pointerEvents: "none",
                }}>
                    {content.tags[index].map((tag) => (
                        <span key={tag} style={{
                            border: "1px solid rgba(255,255,255,.55)", borderRadius: 5,
                            padding: "1px 3px", fontSize: 7,
                            background: "rgba(0,0,0,.58)", color: "#fff",
                        }}>{tag}</span>
                    ))}
                </div>
            )}

            {!!content.production?.[index]?.length && (
                <div style={{
                    position: "absolute", top: 19, right: 3,
                    display: "flex", flexWrap: "wrap", gap: 3,
                    alignItems: "center", justifyContent: "flex-end",
                    zIndex: 2, padding: 2, borderRadius: 4,
                    background: "rgba(0,0,0,.58)",
                }}>
                    {content.production[index].map((item, i) => (
                        <span key={`${item.ressource}-${i}`} style={{
                            display: "inline-flex", alignItems: "center", gap: 1,
                            fontSize: 9, fontWeight: 700, color: "#fff",
                        }}>
<RessourceText
    ressources={content.production[index]}
    style={{ fontSize: 24 }}
/>
                        </span>
                    ))}
                </div>
            )}

            {activeActions.map((action) => {
                const actionType = ACTION_TYPES.find((type) => type.value === action.type)
                    || ACTION_TYPES[2];
                const isRight = action.actionIndex === 3;
                const background = action.type === "obligatoire"
                    ? "rgba(198,40,40,.76)"
                    : action.type === "gratuite"
                        ? "rgba(46,139,87,.76)"
                        : "rgba(255,255,255,.78)";

                return (
                    <div key={action.actionIndex} style={{
                        position: "absolute",
                        zIndex: 3,
                        ...actionPositions[action.actionIndex],
                        width: "fit-content",
                        maxWidth: isRight ? actionPositions[3].maxWidth : "72%",
                        boxSizing: "border-box",
                        background,
                        color: action.type === "principale" ? "#171717" : "#fff",
                        border: `1px solid ${actionType.color === "#ffffff" ? "rgba(40,40,40,.45)" : actionType.color}`,
                        borderRadius: 4,
                        padding: "2px 4px",
                        fontSize: 8,
                        lineHeight: "10px",
                        overflowWrap: "anywhere",
                        textAlign: "center",
                        display: "block",
                    }}>
                        <Text text={action.texte} />
                    </div>
                );
            })}
        </div>
    );
}

function SideDisplay({ content, side, style = {} }) {
    const firstIndex = side === "recto" ? 0 : 2;
    const secondIndex = firstIndex + 1;
    const hasFirst = faceExists(content, firstIndex);
    const hasSecond = faceExists(content, secondIndex);
    const hasAny = hasFirst || hasSecond;

    if (!hasAny) {
        return <div style={{ ...PokerPo, background: "#000", ...style }} />;
    }

    const split = hasFirst && hasSecond;
    const height = split ? PokerPo.height / 2 : PokerPo.height;

    return (
        <div style={{
            ...PokerPo,
            height: PokerPo.height,
            boxSizing: "border-box",
            overflow: "hidden",
            background: "#111",
            border: "2px solid #555",
            display: "flex",
            flexDirection: "column",
            ...style,
        }}>
            {hasFirst && (
                <FaceDisplay
                    content={content}
                    index={firstIndex}
                    height={height}
                    showNumber={side === "recto" && (hasFirst || !hasSecond)}
                />
            )}
            {hasSecond && (
                <FaceDisplay
                    content={content}
                    index={secondIndex}
                    height={height}
                    showNumber={side === "recto" && !hasFirst}
                />
            )}
        </div>
    );
}

function ActionForm({ action, faceIndex, actionIndex, onChange }) {
    const type = action.type || "";
    const color = ACTION_TYPES.find((item) => item.value === type)?.color || "#999";

    const update = (patch) => {
        onChange(faceIndex, actionIndex, { ...action, ...patch });
    };

    return (
        <div style={{
            border: "1px solid #bbb",
            borderLeft: `5px solid ${color === "#ffffff" ? "#888" : color}`,
            borderRadius: 6,
            padding: 8,
            marginBottom: 8,
        }}>
            <strong>{ACTION_LABELS[actionIndex]}:  </strong>
                <EnumInput
                    name="type"
                    value={action}
                    enumClass={ACTION_ENUM}
                    aucun
                    onChange={(name, nextType) => update({ [name]: nextType })}
                />
<br />
            {type !== "" && type !== "aucun" && (
                <EditorInput
                    name="texte"
                    value={action}
                    onChange={(name, texte) => update({ [name]: texte })}
                    label="Texte de l'action"
                />
            )}
        </div>
    );
}

function Form({ content, onChange, onSubmit, style }) {
    const updateAction = (faceIndex, actionIndex, nextAction) => {
        const nextFaces = (content.actions || emptyFaceActions()).map((faceActions, i) =>
            i === faceIndex
                ? faceActions.map((action, j) => j === actionIndex ? nextAction : action)
                : faceActions
        );
        onChange("actions", nextFaces);
    };

    const toggleFace = (index, checked) => {
        const next = [...(content.facesActives || [true, false, false, false])];
        next[index] = checked;
        onChange("facesActives", next);
    };

    return (
        <FormBase content={content} onChange={onChange} onSubmit={onSubmit} style={style}>
            <NumberInput
                name="numero"
                value={content}
                onChange={onChange}
                label="Numéro de carte"
            />

            {FACE_LABELS.map((label, index) => {
                const active = faceExists(content, index);
                const isRequired = index === 0;
                return (
                    <section key={FACE_KEYS[index]} style={{
                        border: "1px solid #aaa",
                        borderRadius: 8,
                        padding: 10,
                        margin: "12px 0",
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <input
                                type="checkbox"
                                checked={active}
                                disabled={isRequired}
                                onChange={(e) => toggleFace(index, e.target.checked)}
                            />
                            <h3 style={{ margin: 0 }}>{label}</h3>
                            {isRequired && <small>(obligatoire)</small>}
                        </div>

                        {active && (
                            <>
                                <TextInput
                                    name="noms"
                                    value={content}
                                    index={index}
                                    onChange={onChange}
                                    label="Nom"
                                />
                                <ImagePicker
                                    name="images"
                                    value={content}
                                    index={index}
                                    onChange={onChange}
                                    label="Image"
                                />
                                <FreeTagInput
                                    name="tags"
                                    value={content}
                                    index={index}
                                    onChange={onChange}
                                    label="Tags"
                                    tagType="FeodalKingdom"
                                />
                                <RessourceInput
                                    name="production"
                                    value={content}
                                    index={index}
                                    onChange={onChange}
                                    label="Production"
                                />

                                <h4>Actions</h4>
                                {(content.actions?.[index] || emptyActions()).map((action, actionIndex) => (
                                    <ActionForm
                                        key={`${index}-${actionIndex}`}
                                        action={action}
                                        faceIndex={index}
                                        actionIndex={actionIndex}
                                        onChange={updateAction}
                                    />
                                ))}
                            </>
                        )}
                    </section>
                );
            })}
        </FormBase>
    );
}

function Recto({ content, style = {} }) {
    return <SideDisplay content={content} side="recto" style={style} />;
}

function Verso({ content, style = {} }) {
    return <SideDisplay content={content} side="verso" style={style} />;
}

function Display({ content, style = {} }) {
    const gap = 8;
    return (
        <div style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-start",
            gap,
            width: PokerPo.width * 2 + gap,
            ...style,
        }}>
            <SideDisplay content={content} side="recto" />
            <SideDisplay content={content} side="verso" />
        </div>
    );
}

export default {
    name: "Carte",
    classe: CarteContent,
    form: Form,
    display: {
        default: Display,
        recto: Recto,
        verso: Verso,
    },
    print: {
        bgColor: "#000000",
        numPage: 1,
        padding: 0,
        page: "A4 portrait",
    },
};
