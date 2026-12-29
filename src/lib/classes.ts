export const classes = (...nomes: (string | false | null | undefined)[]) => nomes.filter(Boolean).join(' ')
