export function validateEmail(email) {
    const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return re.test(email);
  }

  export const zipcodeRegex = /^[a-z0-9][a-z0-9\- ]{0,10}[a-z0-9]$/i;