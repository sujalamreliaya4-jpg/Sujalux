import Image from "next/image";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

export function TextWords({ children }: { children: ReactNode }) {
  return Children.map(children, (child) => {
    if (typeof child === "string")
      return child.split(/(\s+)/).map((word, index) =>
        word.trim() ? (
          <span className="text-word" key={index}>
            <span className="text-word-inner">{word}</span>
          </span>
        ) : (
          word
        ),
      );
    if (isValidElement<{ children?: ReactNode }>(child))
      return cloneElement(child, {}, <TextWords>{child.props.children}</TextWords>);
    return child;
  });
}

export function Badge({ children, dotSrc }: { children: ReactNode; dotSrc?: string }) {
  return (
    <span className="badge" data-reveal>
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={dotSrc ?? "/assets/badge-dot-mobile.svg"}
        />
        <img src={dotSrc ?? "/assets/badge-dot.svg"} width="27" height="27" alt="" />
      </picture>
      {children}
    </span>
  );
}

export function SectionHeading({
  label,
  title,
  description,
  id,
}: {
  label: ReactNode;
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="section-heading">
      <Badge>{label}</Badge>
      <h2 id={id} data-text-reveal>
        <TextWords>{title}</TextWords>
      </h2>
      <p data-reveal>{description}</p>
    </div>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`section-divider ${className}`} aria-hidden="true">
      <Image src="/assets/plus.svg" width={32} height={32} alt="" />
    </div>
  );
}
