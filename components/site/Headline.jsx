import { Fragment } from "react";

function Words({ text, start = 0 }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      {index > 0 && " "}
      <span className="site-word">
        <span style={{ "--word": start + index }}>{word}</span>
      </span>
    </Fragment>
  ));
}

// A heading whose words slide up as it enters the screen, with one highlighted phrase.
export default function Headline({ as: Tag = "h2", text, highlight, after }) {
  const highlightStart = text ? text.split(" ").length : 0;
  const afterStart =
    highlightStart + (highlight ? highlight.split(" ").length : 0);

  return (
    <Tag className="site-headline" data-reveal="words">
      {text && <Words text={text} />}
      {highlight && (
        <>
          {" "}
          <span className="site-highlight">
            <Words start={highlightStart} text={highlight} />
          </span>
        </>
      )}
      {after && (
        <>
          {" "}
          <Words start={afterStart} text={after} />
        </>
      )}
    </Tag>
  );
}
