require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./db");

const app = express();

const PORT = process.env.PORT || 3003;

const STATUS_VALIDOS = [
    "PREPARANDO",
    "ENVIADO",
    "EM_TRANSITO",
    "ENTREGUE",
    "CANCELADO"
];

app.use(express.json());

connectDB();

const entregaSchema = new mongoose.Schema({
    pedido_id: {
        type: String,
        required: true
    },
    endereco: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: STATUS_VALIDOS,
        default: "PREPARANDO"
    },
    codigo_rastreio: {
        type: String,
        required: true
    }
});

const Entrega = mongoose.model("Entrega", entregaSchema);

app.get("/entregas", async (req, res) => {
    try {
        const entregas = await Entrega.find().sort({ _id: 1 });
        res.json(entregas);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar entregas"
        });
    }
});

app.get("/entregas/pedido/:pedido_id", async (req, res) => {
    try {
        const entrega = await Entrega.findOne({ pedido_id: req.params.pedido_id });

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada para este pedido"
            });
        }

        res.json(entrega);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar entrega por pedido"
        });
    }
});

app.get("/entregas/:id", async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            erro: "ID de entrega inválido"
        });
    }

    try {
        const entrega = await Entrega.findById(req.params.id);

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada"
            });
        }

        res.json(entrega);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar entrega"
        });
    }
});

app.put("/entregas/:id/status", async (req, res) => {
    const { status } = req.body;

    if (!status || !STATUS_VALIDOS.includes(status)) {
        return res.status(400).json({
            erro: `Status inválido. Valores permitidos: ${STATUS_VALIDOS.join(", ")}`
        });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            erro: "ID de entrega inválido"
        });
    }

    try {
        const entrega = await Entrega.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada"
            });
        }

        res.json(entrega);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao atualizar status da entrega"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Entregas rodando na porta ${PORT}`);
});
