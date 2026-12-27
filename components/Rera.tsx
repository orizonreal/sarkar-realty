import { Fragment } from "react";

/** Long registration numbers may only break after a slash. */
export const Rera = ({ value }: { value: string }) => (
  <span className="num">
    {value.split("/").map((part, i, all) => (
      <Fragment key={i}>
        {part}
        {i < all.length - 1 && (
          <>
            /<wbr />
          </>
        )}
      </Fragment>
    ))}
  </span>
);
