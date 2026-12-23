import { createContext, useContext } from 'react';
import { Text as NativeText, TextInput as NativeTextInput } from 'react-native';

/**
 * `Text` e `TextInput` do app, com a fonte Plus Jakarta Sans. Use sempre
 * estes no lugar dos do React Native, que não tem fonte padrão global.
 *
 * O app não usa negrito: `font-extrabold` é só do logotipo. Cada peso é um
 * arquivo de fonte (veja `tailwind.config.js`); outros não têm efeito.
 */

const WEIGHT_CLASS = /(^|\s)font-(normal|extrabold)(\s|$)/;

/** Texto dentro de texto herda a fonte de fora. */
const InsideTextContext = createContext(false);

function withFont(className = '') {
  return WEIGHT_CLASS.test(className) ? className : `font-normal ${className}`;
}

export function Text({
  className,
  ...props
}: React.ComponentProps<typeof NativeText>) {
  const isInsideText = useContext(InsideTextContext);
  const text = (
    <NativeText
      className={isInsideText ? className : withFont(className)}
      {...props}
    />
  );
  return isInsideText ? (
    text
  ) : (
    <InsideTextContext value={true}>{text}</InsideTextContext>
  );
}

export function TextInput({
  className,
  ...props
}: React.ComponentProps<typeof NativeTextInput>) {
  return <NativeTextInput className={withFont(className)} {...props} />;
}
