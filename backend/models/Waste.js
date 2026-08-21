const mongoose = require("mongoose");

const wasteSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      required: true
    },

    type: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    status: {
      type: String,
      default: "Collection scheduled"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Waste", wasteSchema);