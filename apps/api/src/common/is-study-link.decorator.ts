import { applyDecorators } from '@nestjs/common';
import { ValidateBy } from 'class-validator';

const MAX_STUDY_LINK_LENGTH = 2048;

/** Mesma regra de `isValidStudyLink` no mobile (`tasks/studyLink.ts`). */
function isValidStudyLink(value: unknown) {
  if (typeof value !== 'string' || value.length > MAX_STUDY_LINK_LENGTH) {
    return false;
  }
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

export function IsStudyLink() {
  return applyDecorators(
    ValidateBy({
      name: 'isStudyLink',
      validator: {
        validate: isValidStudyLink,
        defaultMessage: () =>
          'O link de estudo deve começar com http:// ou https:// e ter no máximo 2048 caracteres.',
      },
    }),
  );
}
