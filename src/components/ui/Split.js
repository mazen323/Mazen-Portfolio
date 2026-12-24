import React from "react";

/** Splits text into words that rise out of a mask, one after another. */
function Split({ text, start = 0 }) {
  return text.split(" ").map((word, i) => (
    <React.Fragment key={i}>
      <span className="w" style={{ "--i": start + i }}>
        <span>{word}</span>
      </span>{" "}
    </React.Fragment>
  ));
}

export default Split;
