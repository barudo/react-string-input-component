export const songNameAttribute = {
  id: 151617,
  name: 'Song Name',
  class: 'String',
  classDescription: 'A string is a sequence of characters',
  attrDescription: "User's height measured in centimeters",
  placeholder: 'Height in cm...',
  savedValue: null,
  validationFunctions: [
    {
      id: 1231566,
      name: 'isString',
      description: 'Check if the input is an integer',
    },
    {
      id: 1236489,
      name: 'isLengthAbove5',
      description: 'Checking if the length of the song name is above 5 characters',
    },
    {
      id: 846164,
      name: 'isStartsWithA',
      description: 'Checking if the song starts with the letter A',
    },
  ],
}

const SESSION_KEY = `string-input:${songNameAttribute.id}:saved-value`

const delay = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))

export async function fetchStringAttribute() {
  await delay(250)

  const savedValue = window.sessionStorage.getItem(SESSION_KEY)

  return {
    ...songNameAttribute,
    savedValue: savedValue === null ? null : savedValue,
  }
}

function validateValue(newValue) {
  if (newValue.toLowerCase() === 'server error') {
    return {
      res: null,
      err: {
        type: 'serverError',
        ref: 'saveAttribute',
        desc: 'The server returned an unexpected error while saving this value.',
      },
    }
  }

  const failedValidations = []

  if (typeof newValue !== 'string') {
    failedValidations.push({
      id: 1231566,
      name: 'isString',
      description: 'Check if the input is an integer',
      hint: 'Submitted value is not a string',
    })
  }

  if (newValue.length <= 5) {
    failedValidations.push({
      id: 1236489,
      name: 'isLengthAbove5',
      description: 'Checking if the length of the song name is above 5 characters',
      hint: 'Submitted text is less than 5 characters',
    })
  }

  if (!newValue.startsWith('A')) {
    failedValidations.push({
      id: 846164,
      name: 'isStartsWithA',
      description: 'Checking if the song starts with the letter A',
      hint: "Submitted text does not start with the letter 'A'",
    })
  }

  if (failedValidations.length > 0) {
    return {
      res: null,
      err: {
        type: 'objectValidation',
        ref: 1465631,
        desc: 'Validation of the object failed based on certain validation functions',
        info: {
          validationFunctions: failedValidations,
        },
      },
    }
  }

  return null
}

export async function saveStringAttribute({ newValue }) {
  await delay(850)

  const validationError = validateValue(newValue)

  if (validationError) {
    return validationError
  }

  window.sessionStorage.setItem(SESSION_KEY, newValue)

  return {
    res: {
      savedValue: newValue,
    },
    err: null,
  }
}
