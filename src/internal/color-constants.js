const cssVariableCache = Object.create(null);

const patterns = {
    CSS_VARIABLE_REFERENCE: /^var\(\s*--[\w-]+\s*\)$/,
    CSS_VARIABLE_NAME: /^var\(\s*--clr-([\w-]+)\s*\)$/,
};

export { cssVariableCache, patterns };
