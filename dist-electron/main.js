"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/main/main.ts
var import_electron2 = require("electron");
var import_path3 = __toESM(require("path"));

// src/main/db/index.ts
var import_crypto = __toESM(require("crypto"));
var import_fs = __toESM(require("fs"));
var import_os = __toESM(require("os"));
var import_path = __toESM(require("path"));
var import_child_process = require("child_process");

// src/shared/constants.ts
var WORKSPACE_FOLDER_NAME = "ScholsOS-Workspace";
var WORKSPACE_DB_NAME = "schols.db";
var WORKSPACE_FALLBACK_NAME = "schols.local.json";
var WORKSPACE_CONFIG_NAME = "workspace.json";
var WORKSPACE_DIRS = [
  "events",
  "materials",
  "materials/papers",
  "materials/tutorials",
  "materials/lectures",
  "materials/solutions",
  "materials/screenshots",
  "materials/handwritten",
  "materials/ai_outputs",
  "founding_docs",
  "exports",
  "exports/ai_handoff_bundles",
  "exports/weekly_audits",
  "exports/csv_exports",
  "imports",
  "imports/csv",
  "backups",
  "backups/daily",
  "backups/manual",
  "backups/pre-import",
  "backups/pre-restore",
  "backups/pre-sync",
  "sync",
  "sync/conflict_reports",
  "templates"
];

// node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    return value;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return json.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value) {
    if (!(value instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path: path4, errorMaps, issueData } = params;
  const fullPath = [...path4, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value = await pair.value;
      syncPairs.push({
        key,
        value
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value) => ({ status: "dirty", value });
var OK = (value) => ({ status: "valid", value });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value, path4, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value;
    this._path = path4;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
  if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version) {
  if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value, options) {
    return this._addCheck({
      kind: "includes",
      value,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value, message) {
    return this._addCheck({
      kind: "startsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value, message) {
    return this._addCheck({
      kind: "endsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema, params) => {
  return new ZodArray({
    type: schema,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema) {
    return this.augment({ [key]: schema });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value of discriminatorValues) {
        if (optionsMap.has(value)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
        }
        optionsMap.set(value, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema = this._def.items[itemIndex] || this._def.rest;
      if (!schema)
        return null;
      return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value = pair.value;
        if (key.status === "aborted" || value.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args, error) {
      return makeIssue({
        data: args,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
          error.addIssue(makeArgsIssue(args, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args) {
        const parsedArgs = me._def.args.safeParse(args, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args, returns, params) {
    return new _ZodFunction({
      args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value, params) => {
  return new ZodLiteral({
    value,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema, params) => {
  return new ZodPromise({
    type: schema,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base))
          return INVALID;
        const result = effect.transform(base.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
          if (!isValid(base))
            return INVALID;
          return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema, effect, params) => {
  return new ZodEffects({
    schema,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
  return new ZodEffects({
    schema,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: (arg) => ZodString.create({ ...arg, coerce: true }),
  number: (arg) => ZodNumber.create({ ...arg, coerce: true }),
  boolean: (arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  }),
  bigint: (arg) => ZodBigInt.create({ ...arg, coerce: true }),
  date: (arg) => ZodDate.create({ ...arg, coerce: true })
};
var NEVER = INVALID;

// src/shared/types/index.ts
var entityTables = [
  "subjects",
  "papers",
  "topics",
  "source_documents",
  "questions",
  "topic_nodes",
  "drills",
  "techniques",
  "labels",
  "attempts",
  "attempt_attachments",
  "error_tallies",
  "marking_records",
  "errors",
  "sessions",
  "blocks",
  "subtasks",
  "drill_items",
  "drill_results",
  "derivations",
  "derivation_attempts",
  "founding_documents",
  "materials",
  "resource_attachments",
  "material_links",
  "plan_blocks",
  "activity_events",
  "cycles",
  "projects",
  "daily_plans",
  "weekly_audits",
  "rewards",
  "focus_events",
  "sync_events",
  "import_batches",
  "conflicts"
];
var healthCheckSchema = external_exports.object({ ok: external_exports.boolean(), ts: external_exports.number().optional() });
var createEntitySchema = external_exports.object({
  table: external_exports.string(),
  data: external_exports.record(external_exports.unknown())
});

// src/main/db/index.ts
var now = () => (/* @__PURE__ */ new Date()).toISOString();
var id = (prefix) => `${prefix}_${import_crypto.default.randomUUID()}`;
var dayKey = () => now().slice(0, 10);
var monthKey = () => now().slice(0, 7);
var literalTextColumns = /* @__PURE__ */ new Set([
  "raw_text",
  "clean_text",
  "clean_latex",
  "prompt_text",
  "prompt_latex",
  "answer_latex",
  "prompt",
  "answer",
  "schols_twist",
  "root_cause",
  "fix_action",
  "final_form",
  "skeleton_steps",
  "common_failures",
  "prerequisites",
  "first_principle",
  "kill_test",
  "notes",
  "reflection_short",
  "next_action"
]);
var localConfigPath = "";
var currentWorkspacePath = "";
var workspaceConfig = null;
var mode = "json-fallback";
var sqlite = null;
var state = emptyState();
function emptyState() {
  return entityTables.reduce((acc, table) => {
    acc[table] = [];
    return acc;
  }, {});
}
function ensureDir(dir) {
  import_fs.default.mkdirSync(dir, { recursive: true });
}
function readJson(file, fallback) {
  try {
    if (!import_fs.default.existsSync(file)) return fallback;
    return JSON.parse(import_fs.default.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJson(file, data) {
  ensureDir(import_path.default.dirname(file));
  const tmp = `${file}.tmp`;
  import_fs.default.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  import_fs.default.renameSync(tmp, file);
}
function naturalKey(table, record) {
  if (table === "questions") {
    return record.id ?? [record.paper_id ?? "", record.year ?? "", record.paper_number ?? "", record.question_number ?? "", record.subquestion ?? ""].join("|");
  }
  if (table === "papers") return record.id ?? [record.paper_number ?? "", record.subject_id ?? "", record.source_type ?? "", record.year ?? "", record.paper_name ?? record.name ?? ""].join("|");
  if (table === "topics") return record.id ?? [record.paper_number ?? "", record.subject_id ?? "", record.topic_name ?? ""].join("|");
  if (table === "topic_nodes") return record.id ?? [record.paper_number ?? "", record.topic_name ?? ""].join("|");
  if (table === "drills") return record.id ?? [record.parent_question_id ?? "", record.topic_id ?? "", record.prompt_latex ?? ""].join("|");
  if (table === "drill_items") return record.id ?? [record.topic_node_id ?? "", record.prompt ?? ""].join("|");
  if (table === "materials") return record.id ?? [record.file_path ?? "", record.url ?? "", record.title ?? ""].join("|");
  if (table === "subjects") return record.id ?? [record.paper_number ?? "", record.name ?? ""].join("|");
  if (table === "source_documents") return [record.title ?? "", record.year ?? "", record.paper_number ?? ""].join("|");
  return record.id;
}
function coerceScalar(value, preserveText = false) {
  if (preserveText) {
    const normalized = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    return normalized.trim() === "" ? null : normalized;
  }
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}
function coerceRow(row) {
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = key.trim();
    if (!normalizedKey) continue;
    if (normalizedKey.endsWith("_tags") || normalizedKey === "labels" || normalizedKey === "technique_tags") {
      out[normalizedKey] = String(value ?? "").split(/[;|,]/).map((item) => item.trim()).filter(Boolean);
      continue;
    }
    out[normalizedKey] = coerceScalar(String(value ?? ""), literalTextColumns.has(normalizedKey));
  }
  return out;
}
function normalizeRecord(table, data, existing) {
  const timestamp = now();
  const record = {
    ...existing ?? {},
    ...data,
    id: data.id ?? data[`${singular(table)}_id`] ?? existing?.id ?? id(prefixFor(table)),
    created_at: existing?.created_at ?? data.created_at ?? timestamp,
    updated_at: timestamp,
    archived_at: Object.prototype.hasOwnProperty.call(data, "archived_at") ? data.archived_at : existing?.archived_at ?? null
  };
  normalizeTagFields(record);
  if (table === "subjects") {
    record.name = record.name ?? record.subject_name ?? record.id;
    record.title = record.title ?? record.name;
  }
  if (table === "papers") {
    record.paper_name = record.paper_name ?? record.name ?? record.title ?? `Paper ${record.paper_number ?? "?"}`;
    record.name = record.name ?? record.paper_name;
    record.subject_id = record.subject_id ?? `PAPER_${record.paper_number ?? "GEN"}`;
    record.subject_name = record.subject_name ?? record.subject_id;
    record.source_type = record.source_type ?? "exam";
    record.title = record.title ?? record.paper_name;
  }
  if (table === "topics") {
    record.topic_name = record.topic_name ?? record.title ?? "Untitled topic";
    record.topic_family = record.topic_family ?? record.domain_tag ?? null;
    record.roi = Number(record.roi ?? record.roi_score ?? 5);
    record.rote_score = Number(record.rote_score ?? record.rote_mark ?? 50);
    record.title = record.title ?? record.topic_name;
  }
  if (table === "questions") {
    record.paper_id = record.paper_id ?? record.paperId ?? null;
    record.subject_id = record.subject_id ?? record.subjectId ?? guessSubjectId(record.paper_number);
    record.source_type = record.source_type ?? "exam";
    record.topic_id = record.topic_id ?? record.primary_topic_id ?? null;
    record.clean_latex = record.clean_latex ?? record.clean_text ?? record.raw_text ?? record.prompt_text ?? "";
    record.marks = Number(record.marks ?? record.marks_available ?? 0) || void 0;
    record.tags = record.tags ?? record.topic_tags ?? [];
    record.status = record.status ?? (record.topic_tags?.length || record.primary_topic_id ? "Ready" : "Triage");
    record.priority = record.priority ?? "P2";
    record.title = record.title ?? `${record.year ?? "Unknown"} P${record.paper_number ?? "?"} Q${record.question_number ?? "?"}${record.subquestion ?? ""}`;
  }
  if (table === "drills") {
    record.prompt_latex = record.prompt_latex ?? record.prompt ?? "";
    record.answer_latex = record.answer_latex ?? record.answer ?? "";
    record.tags = record.tags ?? [];
    record.title = record.title ?? String(record.prompt_latex).slice(0, 90);
  }
  if (table === "materials") {
    record.title = record.title ?? record.original_filename ?? import_path.default.basename(String(record.file_path ?? "Material"));
    record.material_type = record.material_type ?? materialTypeFromPath(record.file_path ?? record.stored_path ?? record.url);
    record.file_path = record.file_path ?? record.stored_path ?? null;
    record.tags = record.tags ?? [];
  }
  if (table === "attempt_attachments") {
    record.file_type = record.file_type ?? "image";
    record.title = record.title ?? "Attempt attachment";
  }
  if (table === "error_tallies") {
    record.error_type = record.error_type ?? "concept";
    record.comment = record.comment ?? record.root_cause ?? "";
    record.count = Number(record.count ?? 1);
    record.title = record.title ?? `${record.error_type}: ${record.comment}`.slice(0, 120);
  }
  if (table === "plan_blocks") {
    record.status = record.status ?? "planned";
    record.title = record.title ?? "Study block";
  }
  if (table === "topic_nodes") {
    record.status = record.status ?? "Active";
    record.roi_score = Number(record.roi_score ?? 50);
    record.rote_mark = Number(record.rote_mark ?? record.roteability_score ?? 50);
    record.insight_demand = 100 - Number(record.rote_mark);
    record.friction_score = Number(record.friction_score ?? 50);
    record.exam_frequency = Number(record.exam_frequency ?? 0);
    record.epi_score = computeEpi(record);
    record.title = record.title ?? record.topic_name;
  }
  if (table === "errors") {
    record.status = record.status ?? "Open";
    record.severity = record.severity ?? "major";
    record.priority = record.priority ?? (["award_killer", "major", "speed_risk"].includes(record.severity) ? record.severity === "award_killer" ? "P0" : "P1" : "P2");
    record.title = record.title ?? `${record.error_type}: ${record.root_cause}`.slice(0, 120);
    record.retest_due_at = record.retest_due_at ?? addDays(record.recurrence_count ? 7 : 2);
  }
  if (table === "attempts") {
    record.status = record.status ?? "Planned";
    record.mode = record.mode ?? "kill_zone";
    record.title = record.title ?? `Attempt ${record.attempt_number ?? 1}`;
  }
  if (table === "sessions") {
    record.status = record.status ?? "planned";
    record.date = record.date ?? dayKey();
    record.title = record.title ?? "Study session";
  }
  if (table === "drill_items") {
    record.status = record.status ?? "Ready";
    record.priority = record.priority ?? "P2";
    record.target_seconds = Number(record.target_seconds ?? 5);
    record.interval_days = Number(record.interval_days ?? 1);
    record.streak = Number(record.streak ?? 0);
    record.total_attempts = Number(record.total_attempts ?? 0);
    record.next_due_at = record.next_due_at ?? dayKey();
    record.title = record.title ?? record.prompt;
  }
  return record;
}
function normalizeTagFields(record) {
  for (const [key, value] of Object.entries(record)) {
    if (!(key.endsWith("_tags") || key === "labels" || key === "tags")) continue;
    if (Array.isArray(value)) {
      record[key] = value.map((item) => String(item).trim()).filter(Boolean);
      continue;
    }
    if (typeof value === "string") {
      record[key] = value.split(/[;|,]/).map((item) => item.trim()).filter(Boolean);
    }
  }
}
function guessSubjectId(paperNumber) {
  if (paperNumber === void 0 || paperNumber === null || paperNumber === "") return "GENERAL";
  if (Number(paperNumber) === 1) return "XSCH3101";
  if (Number(paperNumber) === 2) return "XSCH3102";
  if (Number(paperNumber) === 3) return "XSCH3103";
  return `PAPER_${paperNumber}`;
}
function materialTypeFromPath(value) {
  const ext = import_path.default.extname(String(value ?? "")).toLowerCase();
  if (ext === ".pdf") return "pdf";
  if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(ext)) return "image";
  if (ext === ".md") return "markdown";
  if (ext === ".txt") return "text";
  if (ext === ".tex") return "latex";
  if (String(value ?? "").startsWith("http")) return "url";
  return "other";
}
function computeEpi(record) {
  const roi = Number(record.roi_score ?? 50);
  const rote = Number(record.rote_mark ?? record.roteability_score ?? 50);
  const friction = Math.max(1, Number(record.friction_score ?? 50));
  return Math.round(Math.min(100, roi * rote / friction));
}
function addDays(days) {
  const date = /* @__PURE__ */ new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function singular(table) {
  if (table.endsWith("ies")) return `${table.slice(0, -3)}y`;
  if (table.endsWith("s")) return table.slice(0, -1);
  return table;
}
function prefixFor(table) {
  const map = {
    subjects: "SUBJ",
    papers: "PAPER",
    topics: "TOPIC",
    source_documents: "SRC",
    questions: "Q",
    topic_nodes: "TOP",
    drills: "DRILL",
    techniques: "TECH",
    labels: "LBL",
    attempts: "ATT",
    attempt_attachments: "AATT",
    error_tallies: "ETAL",
    marking_records: "MARK",
    errors: "ERR",
    sessions: "SES",
    blocks: "BLK",
    subtasks: "SUB",
    drill_items: "DRILL",
    drill_results: "DRES",
    derivations: "DER",
    derivation_attempts: "DATT",
    founding_documents: "FDOC",
    materials: "MAT",
    resource_attachments: "ATTACH",
    material_links: "MLINK",
    plan_blocks: "PLAN",
    activity_events: "ACT",
    cycles: "CYC",
    projects: "PROJ",
    daily_plans: "DAY",
    weekly_audits: "AUDIT",
    rewards: "XP",
    focus_events: "FOCUS",
    sync_events: "SYNC",
    import_batches: "IMPORT",
    conflicts: "CONF"
  };
  return map[table];
}
function setupSqlite(workspacePath) {
  try {
    const Database = require("better-sqlite3");
    sqlite = new Database(import_path.default.join(workspacePath, WORKSPACE_DB_NAME));
    sqlite.pragma("journal_mode = WAL");
    sqlite.prepare(
      "CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)"
    ).run();
    for (const table of entityTables) {
      sqlite.prepare(
        `CREATE TABLE IF NOT EXISTS ${table} (id TEXT PRIMARY KEY, data_json TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`
      ).run();
    }
    sqlite.prepare(
      `CREATE TABLE IF NOT EXISTS exam_simulations (
          id TEXT PRIMARY KEY,
          paper_number INTEGER,
          year INTEGER,
          mode TEXT NOT NULL,
          timer_minutes INTEGER NOT NULL,
          started_at TEXT NOT NULL,
          ended_at TEXT,
          total_marks_available INTEGER,
          total_marks_awarded INTEGER,
          floor_threshold INTEGER DEFAULT 65,
          verdict TEXT,
          contamination_flag INTEGER DEFAULT 0,
          notes TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )`
    ).run();
    sqlite.prepare(
      `CREATE TABLE IF NOT EXISTS exam_simulation_questions (
          id TEXT PRIMARY KEY,
          sim_id TEXT NOT NULL,
          question_id TEXT,
          question_slot TEXT NOT NULL,
          question_order INTEGER,
          started_at TEXT,
          ended_at TEXT,
          elapsed_seconds INTEGER,
          target_seconds INTEGER,
          status TEXT DEFAULT 'unseen',
          marks_available INTEGER,
          marks_awarded INTEGER,
          created_at TEXT NOT NULL,
          FOREIGN KEY (sim_id) REFERENCES exam_simulations(id)
        )`
    ).run();
    mode = "sqlite";
  } catch (error) {
    sqlite = null;
    mode = "json-fallback";
    console.warn("SQLite adapter unavailable; using JSON fallback store.", error);
  }
}
function loadState(workspacePath) {
  state = emptyState();
  if (sqlite) {
    for (const table of entityTables) {
      const rows = sqlite.prepare(`SELECT data_json FROM ${table}`).all();
      state[table] = rows.map((row) => JSON.parse(row.data_json));
    }
    return;
  }
  state = readJson(import_path.default.join(workspacePath, WORKSPACE_FALLBACK_NAME), emptyState());
  for (const table of entityTables) state[table] = state[table] ?? [];
}
function persistTable(table) {
  if (sqlite) {
    const insert = sqlite.prepare(
      `INSERT INTO ${table} (id, data_json, created_at, updated_at) VALUES (@id, @data_json, @created_at, @updated_at)
       ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`
    );
    const tx = sqlite.transaction((records) => {
      for (const record of records) {
        insert.run({
          id: record.id,
          data_json: JSON.stringify(record),
          created_at: record.created_at,
          updated_at: record.updated_at
        });
      }
    });
    tx(state[table]);
    return;
  }
  writeJson(import_path.default.join(currentWorkspacePath, WORKSPACE_FALLBACK_NAME), state);
}
function replaceAllState(newState) {
  state = newState;
  for (const table of entityTables) state[table] = state[table] ?? [];
  if (sqlite) {
    const tx = sqlite.transaction(() => {
      for (const table of entityTables) {
        sqlite.prepare(`DELETE FROM ${table}`).run();
        const insert = sqlite.prepare(
          `INSERT INTO ${table} (id, data_json, created_at, updated_at) VALUES (@id, @data_json, @created_at, @updated_at)`
        );
        for (const record of state[table]) {
          insert.run({
            id: record.id,
            data_json: JSON.stringify(record),
            created_at: record.created_at ?? now(),
            updated_at: record.updated_at ?? now()
          });
        }
      }
    });
    tx();
  } else {
    writeJson(import_path.default.join(currentWorkspacePath, WORKSPACE_FALLBACK_NAME), state);
  }
}
function writeWorkspaceTemplates(workspacePath) {
  for (const [name, content] of Object.entries(TEMPLATE_FILES)) {
    const file = import_path.default.join(workspacePath, "templates", name);
    if (!import_fs.default.existsSync(file)) import_fs.default.writeFileSync(file, content, "utf8");
  }
}
function createWorkspaceConfig(workspacePath) {
  const file = import_path.default.join(workspacePath, WORKSPACE_CONFIG_NAME);
  const existing = readJson(file, null);
  workspaceConfig = existing ?? {
    id: id("WORKSPACE"),
    name: "Schols OS Workspace",
    device_id: `${import_os.default.hostname()}_${import_crypto.default.randomUUID().slice(0, 8)}`,
    git_remote: null
  };
  writeJson(file, workspaceConfig);
}
function updateWorkspaceConfig(partial) {
  workspaceConfig = { ...workspaceConfig, ...partial };
  writeJson(import_path.default.join(currentWorkspacePath, WORKSPACE_CONFIG_NAME), workspaceConfig);
}
function ensureWorkspace(workspacePath) {
  currentWorkspacePath = workspacePath;
  ensureDir(workspacePath);
  for (const dir of WORKSPACE_DIRS) ensureDir(import_path.default.join(workspacePath, dir));
  createWorkspaceConfig(workspacePath);
  writeWorkspaceTemplates(workspacePath);
  setupSqlite(workspacePath);
  loadState(workspacePath);
  if (state.labels.length === 0) seedLabels();
  if (!workspaceConfig?.paper_first_migrated_at) {
    createSnapshot("pre-paper-first-refactor");
    updateWorkspaceConfig({ paper_first_migrated_at: now() });
  }
  appendActivity("workspace", workspaceConfig?.id ?? "workspace", "workspace.opened", { path: workspacePath });
}
function seedLabels() {
  const labels = [
    ["P0", "priority"],
    ["P1", "priority"],
    ["P2", "priority"],
    ["P3", "priority"],
    ["P4", "priority"],
    ["Award Killer", "risk"],
    ["Speed Risk", "risk"],
    ["Reattempt Due", "view"],
    ["Proof Layer", "source"],
    ["AI Output", "source"]
  ].map(([name, label_type]) => normalizeRecord("labels", { name, label_type, title: name }));
  state.labels = labels;
  persistTable("labels");
}
async function initDatabase(userDataPath, homePath) {
  const userData = userDataPath ?? import_path.default.join(import_os.default.homedir(), ".schols-os");
  localConfigPath = import_path.default.join(userData, "config.json");
  const localConfig = readJson(localConfigPath, {});
  const defaultWorkspace = import_path.default.join(homePath ?? import_os.default.homedir(), WORKSPACE_FOLDER_NAME);
  ensureWorkspace(localConfig.workspacePath ?? defaultWorkspace);
  writeJson(localConfigPath, { workspacePath: currentWorkspacePath });
}
async function healthCheck() {
  return { ok: Boolean(currentWorkspacePath), mode, path: currentWorkspacePath };
}
function getWorkspace() {
  if (!currentWorkspacePath) throw new Error("Workspace not initialized");
  return {
    id: workspaceConfig?.id ?? "workspace",
    name: workspaceConfig?.name ?? "Schols OS Workspace",
    path: currentWorkspacePath,
    device_id: workspaceConfig?.device_id ?? import_os.default.hostname(),
    storage_mode: mode,
    git_remote: workspaceConfig?.git_remote ?? null,
    last_backup_at: workspaceConfig?.last_backup_at ?? null,
    last_sync_at: workspaceConfig?.last_sync_at ?? null
  };
}
function setWorkspacePath(workspacePath) {
  ensureWorkspace(workspacePath);
  writeJson(localConfigPath, { workspacePath });
  return getWorkspace();
}
function createDefaultWorkspace() {
  return setWorkspacePath(import_path.default.join(import_os.default.homedir(), WORKSPACE_FOLDER_NAME));
}
function listEntities(table, filters = {}) {
  const includeArchived = Boolean(filters.includeArchived);
  const onlyArchived = Boolean(filters.onlyArchived);
  const records = state[table] ?? [];
  return records.filter((record) => {
    if (onlyArchived) return Boolean(record.archived_at);
    if (includeArchived) return true;
    return !record.archived_at;
  }).filter((record) => {
    for (const [key, value] of Object.entries(filters)) {
      if (key === "includeArchived" || key === "onlyArchived") continue;
      if (value === void 0 || value === null || value === "") continue;
      if (key === "search") {
        const haystack = JSON.stringify(record).toLowerCase();
        if (!haystack.includes(String(value).toLowerCase())) return false;
        continue;
      }
      if (record[key] !== value) return false;
    }
    return true;
  }).sort((a, b) => String(b.updated_at ?? "").localeCompare(String(a.updated_at ?? "")));
}
function getEntity(table, entityId) {
  return state[table]?.find((record) => record.id === entityId) ?? null;
}
function createEntity(table, data, eventType = `${table}.created`) {
  const record = normalizeRecord(table, data);
  state[table].push(record);
  persistTable(table);
  appendEvent(table, record.id, "create", record);
  appendActivity(table, record.id, eventType, record);
  if (table === "errors") {
    const error = record;
    if (error.question_id) {
      updateEntity("questions", error.question_id, {
        status: "Reattempt Due",
        retest_due_at: error.retest_due_at,
        priority: error.severity === "award_killer" ? "P0" : error.severity === "minor" || error.severity === "cosmetic" ? "P2" : "P1"
      });
    }
    createEntity("drill_items", {
      question_id: error.question_id ?? null,
      topic_node_id: error.topic_node_id ?? null,
      drill_type: error.error_type === "time" || error.error_type === "time_overrun" ? "speed_ladder" : error.error_type === "knowledge" ? "formula_recall" : "error_variant",
      prompt: `Repair: ${error.root_cause}`,
      answer: error.fix_action ?? "Write the correction rule, then reattempt the linked question.",
      target_seconds: error.error_type === "time" || error.error_type === "time_overrun" ? 120 : 30,
      difficulty: error.severity === "award_killer" ? 5 : 3,
      next_due_at: dayKey(),
      tags: ["repair-pack", error.error_type].filter(Boolean),
      priority: error.severity === "award_killer" ? "P0" : "P1",
      title: `Repair drill - ${error.title}`
    }, "drill_items.generated_from_error");
  }
  return record;
}
function updateEntity(table, entityId, patch) {
  const index = state[table].findIndex((record2) => record2.id === entityId);
  if (index === -1) throw new Error(`Missing ${table} record ${entityId}`);
  const record = normalizeRecord(table, patch, state[table][index]);
  state[table][index] = record;
  persistTable(table);
  appendEvent(table, record.id, "update", patch);
  appendActivity(table, record.id, `${table}.updated`, patch);
  return record;
}
function archiveEntity(table, entityId) {
  return updateEntity(table, entityId, { archived_at: now(), status: "Archived" });
}
function deleteEntity(table, entityId) {
  const index = state[table].findIndex((record) => record.id === entityId);
  if (index === -1) throw new Error(`Missing ${table} record ${entityId}`);
  const [deleted] = state[table].splice(index, 1);
  if (sqlite) {
    sqlite.prepare(`DELETE FROM ${table} WHERE id = ?`).run(entityId);
  } else {
    persistTable(table);
  }
  return { deleted: true, record: deleted };
}
function appendActivity(entityType, entityId, eventType, payload) {
  const activity = normalizeRecord("activity_events", {
    entity_type: entityType,
    entity_id: entityId,
    event_type: eventType,
    payload_json: JSON.stringify(payload ?? {})
  });
  state.activity_events.push(activity);
  persistTable("activity_events");
  return activity;
}
function appendEvent(entityType, entityId, action, payload) {
  if (!currentWorkspacePath || !workspaceConfig) return;
  const event = {
    eventId: id("EVT"),
    deviceId: workspaceConfig.device_id,
    timestamp: now(),
    entityType,
    entityId,
    action,
    payload
  };
  const file = import_path.default.join(currentWorkspacePath, "events", `${workspaceConfig.device_id}_${monthKey()}.jsonl`);
  import_fs.default.appendFileSync(file, `${JSON.stringify(event)}
`, "utf8");
}
function parseCsv(csvText) {
  const rows = [];
  let current = "";
  let row = [];
  let quoted = false;
  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const next = csvText[i + 1];
    if (char === '"' && quoted && next === '"') {
      current += '"';
      i += 1;
      continue;
    }
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (char === "," && !quoted) {
      row.push(current);
      current = "";
      continue;
    }
    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(current);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      current = "";
      continue;
    }
    current += char;
  }
  row.push(current);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  if (rows.length === 0) return [];
  const headers = rows[0].map((header, index) => {
    const trimmed = header.trim();
    return index === 0 ? trimmed.replace(/^\uFEFF/, "") : trimmed;
  });
  return rows.slice(1).map((values, index) => ({
    __row: index + 2,
    ...headers.reduce((acc, header, valueIndex) => {
      acc[header] = values[valueIndex] ?? "";
      return acc;
    }, {})
  }));
}
function tableForImport(entity) {
  if (entity === "materials_manifest") return "resource_attachments";
  if (entity === "drill_items") return "drill_items";
  if (entity === "topic_nodes") return "topic_nodes";
  return entity;
}
function requiredColumns(entity) {
  const map = {
    papers: ["paper_name", "paper_number", "subject_id"],
    topics: ["topic_name"],
    source_documents: ["title", "doc_type"],
    questions: ["paper_id", "paper_number", "question_number", "clean_latex"],
    topic_nodes: ["topic_name", "topic_type"],
    techniques: ["name"],
    drills: ["prompt_latex", "drill_type"],
    drill_items: ["prompt", "answer", "drill_type"],
    derivations: ["name"],
    attempts: ["question_id", "mode"],
    errors: ["question_id", "error_type", "root_cause"],
    error_tallies: ["question_id", "error_type", "comment"],
    materials: ["title", "material_type"],
    materials_manifest: ["original_filename", "stored_path"]
  };
  return map[entity];
}
function previewCsv(entity, csvText) {
  const rows = parseCsv(csvText);
  const required = requiredColumns(entity);
  const headers = rows[0] ? Object.keys(rows[0]).filter((key) => key !== "__row") : [];
  const missing = required.filter((column) => !headers.includes(column));
  return {
    entity,
    headers,
    missing,
    rows: rows.slice(0, 20).map((row) => coerceRow(row)),
    totalRows: rows.length
  };
}
function importCsv(entity, csvText, conflict = "skip", options = {}) {
  createSnapshot(`pre-import-${entity}`);
  const rows = parseCsv(csvText);
  const table = tableForImport(entity);
  const batchId = id("IMPORT");
  const sourceName = options.sourceName ?? `${entity}-${options.sourceType ?? "paste"}-${now().replace(/[:.]/g, "-")}.csv`;
  const storedCsvPath = storeImportCsv(batchId, entity, sourceName, csvText);
  const report = {
    entity,
    batchId,
    sourceName,
    storedCsvPath,
    imported: 0,
    updated: 0,
    skippedDuplicates: 0,
    needsTriage: 0,
    importedIds: [],
    updatedIds: [],
    skippedDuplicateIds: [],
    errors: []
  };
  createEntity("import_batches", {
    id: batchId,
    title: sourceName,
    entity,
    table,
    source_type: options.sourceType ?? "paste",
    source_name: sourceName,
    source_path: options.sourcePath ?? null,
    stored_csv_path: storedCsvPath,
    conflict,
    total_rows: rows.length,
    imported: 0,
    updated: 0,
    skippedDuplicates: 0,
    needsTriage: 0,
    imported_ids: [],
    updated_ids: [],
    skipped_duplicate_ids: [],
    errors_json: "[]"
  }, "import_batches.created");
  const required = requiredColumns(entity);
  rows.forEach((row) => {
    const rowNumber = Number(row.__row);
    const cleanRow = { ...row };
    delete cleanRow.__row;
    const missing = required.filter((column) => !cleanRow[column] || String(cleanRow[column]).trim() === "");
    if (missing.length > 0 && !(entity === "questions" && (cleanRow.raw_text || cleanRow.clean_text))) {
      report.errors.push({ row: rowNumber, reason: `Missing required columns: ${missing.join(", ")}` });
      return;
    }
    const data = coerceRow(cleanRow);
    const duplicate = state[table].find((existing) => naturalKey(table, existing) === naturalKey(table, data));
    if (duplicate && conflict === "skip") {
      report.skippedDuplicates += 1;
      report.skippedDuplicateIds?.push(duplicate.id);
      return;
    }
    if (duplicate && conflict === "update") {
      updateEntity(table, duplicate.id, {
        ...data,
        last_import_batch_id: batchId,
        last_import_source_name: sourceName
      });
      report.updated += 1;
      report.updatedIds?.push(duplicate.id);
      return;
    }
    const record = createEntity(table, {
      ...data,
      import_batch_id: batchId,
      import_source_name: sourceName,
      last_import_batch_id: batchId,
      last_import_source_name: sourceName
    }, `${entity}.imported`);
    if (table === "questions" && record.status === "Triage") report.needsTriage += 1;
    report.imported += 1;
    report.importedIds?.push(record.id);
  });
  updateEntity("import_batches", batchId, {
    imported: report.imported,
    updated: report.updated,
    skippedDuplicates: report.skippedDuplicates,
    needsTriage: report.needsTriage,
    imported_ids: report.importedIds ?? [],
    updated_ids: report.updatedIds ?? [],
    skipped_duplicate_ids: report.skippedDuplicateIds ?? [],
    errors_json: JSON.stringify(report.errors),
    status: report.errors.length ? "partial" : "ok"
  });
  createEntity("sync_events", {
    event_type: "import",
    status: report.errors.length ? "partial" : "ok",
    details_json: JSON.stringify(report),
    title: `Imported ${entity}`
  });
  return report;
}
function storeImportCsv(batchId, entity, sourceName, csvText) {
  const safeName = sanitizeFileName(sourceName.endsWith(".csv") ? sourceName : `${sourceName}.csv`);
  const storedPath = import_path.default.join("imports", "csv", `${batchId}-${entity}-${safeName}`);
  const fullPath = import_path.default.join(currentWorkspacePath, storedPath);
  ensureDir(import_path.default.dirname(fullPath));
  import_fs.default.writeFileSync(fullPath, csvText, "utf8");
  return storedPath;
}
function sanitizeFileName(value) {
  return Array.from(value).map((char) => char.charCodeAt(0) < 32 || '<>:"/\\|?*'.includes(char) ? "_" : char).join("").slice(0, 160);
}
function createSnapshot(reason = "manual") {
  const stamp = now().replace(/[:.]/g, "-");
  const dir = reason.startsWith("pre-import") ? import_path.default.join(currentWorkspacePath, "backups", "pre-import") : reason.startsWith("pre-restore") ? import_path.default.join(currentWorkspacePath, "backups", "pre-restore") : reason.startsWith("pre-paper-first") ? import_path.default.join(currentWorkspacePath, "backups") : reason.startsWith("pre-sync") ? import_path.default.join(currentWorkspacePath, "backups", "pre-sync") : reason.startsWith("manual") ? import_path.default.join(currentWorkspacePath, "backups", "manual") : import_path.default.join(currentWorkspacePath, "backups", "daily");
  ensureDir(dir);
  const file = import_path.default.join(dir, `${reason}-${stamp}.json`);
  const snapshot = {
    schemaVersion: "1.0.0",
    exportedAt: now(),
    reason,
    workspace: getWorkspace(),
    tables: state
  };
  writeJson(file, snapshot);
  updateWorkspaceConfig({ last_backup_at: now() });
  createEntity("sync_events", {
    event_type: "backup",
    status: "ok",
    details_json: JSON.stringify({ file }),
    title: `Backup ${reason}`
  });
  return { file, exportedAt: snapshot.exportedAt };
}
function exportFull() {
  return JSON.stringify(
    {
      schemaVersion: "1.0.0",
      exportedAt: now(),
      workspace: getWorkspace(),
      tables: state,
      attachmentsManifest: state.resource_attachments
    },
    null,
    2
  );
}
function importFull(jsonText) {
  createSnapshot("pre-restore-backup");
  const parsed = JSON.parse(jsonText);
  const next = emptyState();
  for (const table of entityTables) next[table] = parsed.tables?.[table] ?? [];
  replaceAllState(next);
  appendActivity("workspace", workspaceConfig?.id ?? "workspace", "backup.imported", {
    exportedAt: parsed.exportedAt
  });
  return { ok: true, tables: entityTables.length };
}
function startSession(payload) {
  const session = createEntity("sessions", {
    title: payload.title ?? "Deep Block",
    session_type: payload.session_type ?? "Deep Work",
    planned_duration_minutes: Number(payload.planned_duration_minutes ?? 50),
    timer_mode: payload.timer_mode ?? "countdown",
    focus_strictness: payload.focus_strictness ?? "soft",
    status: "active",
    started_at: now(),
    date: dayKey(),
    paper_id: payload.paper_id ?? null
  });
  const block = createEntity("blocks", {
    session_id: session.id,
    title: payload.block_title ?? session.title,
    block_type: payload.block_type ?? "kill_zone",
    timer_mode: session.timer_mode,
    hard_stop: true,
    actual_start: now(),
    linked_question_id: payload.question_id ?? null,
    linked_topic_id: payload.topic_node_id ?? null
  });
  const subtasks = (payload.subtasks?.length ? payload.subtasks : defaultSubtasks()).map(
    (task, index) => createEntity("subtasks", {
      block_id: block.id,
      title: typeof task === "string" ? task : task.title,
      target_minutes: typeof task === "string" ? 10 : Number(task.target_minutes ?? 10),
      status: index === 0 ? "active" : "queued",
      started_at: index === 0 ? now() : null,
      linked_question_id: payload.question_id ?? null,
      linked_topic_id: payload.topic_node_id ?? null
    })
  );
  updateEntity("sessions", session.id, {
    active_block_id: block.id,
    active_subtask_id: subtasks[0]?.id ?? null
  });
  return { session: getEntity("sessions", session.id), block, subtasks };
}
function defaultSubtasks() {
  return [
    { title: "Read and classify question", target_minutes: 5 },
    { title: "Set up method and diagram", target_minutes: 10 },
    { title: "Solve under timer", target_minutes: 25 },
    { title: "Check units/signs/logic", target_minutes: 5 },
    { title: "Mark and log errors", target_minutes: 15 }
  ];
}
function pauseSession(sessionId) {
  return updateEntity("sessions", sessionId, { status: "paused", paused_at: now() });
}
function resumeSession(sessionId) {
  return updateEntity("sessions", sessionId, { status: "active", paused_at: null });
}
function completeSubtask(subtaskId, actualSeconds) {
  const subtask = getEntity("subtasks", subtaskId);
  if (!subtask) throw new Error("Missing subtask");
  const start = subtask.started_at ? new Date(subtask.started_at).getTime() : Date.now();
  const elapsed = actualSeconds ?? Math.max(0, Math.round((Date.now() - start) / 1e3));
  const completed = updateEntity("subtasks", subtaskId, {
    status: "complete",
    completed_at: now(),
    actual_seconds: elapsed
  });
  const siblings = state.subtasks.filter((item) => item.block_id === subtask.block_id && item.status !== "complete").sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? ""));
  const nextTask = siblings[0];
  if (nextTask) updateEntity("subtasks", nextTask.id, { status: "active", started_at: now() });
  return { completed, next: nextTask ? getEntity("subtasks", nextTask.id) : null };
}
function completeSession(sessionId, summary) {
  const subtasks = state.subtasks.filter((subtask) => {
    const block = state.blocks.find((item) => item.id === subtask.block_id);
    return block?.session_id === sessionId;
  });
  const actualSeconds = subtasks.reduce((sum, task) => sum + Number(task.actual_seconds ?? 0), 0);
  return updateEntity("sessions", sessionId, {
    status: "completed",
    completed_at: now(),
    actual_duration_minutes: Math.round(actualSeconds / 60),
    summary,
    xp_earned: 50 + Math.round(actualSeconds / 600)
  });
}
function startAttempt(payload) {
  const question = getEntity("questions", payload.question_id);
  if (!question) throw new Error("Question is required");
  const existing = state.attempts.find(
    (attempt2) => attempt2.question_id === payload.question_id && attempt2.status === "Running"
  );
  if (existing) return existing;
  const attemptCount = state.attempts.filter((attempt2) => attempt2.question_id === payload.question_id).length;
  const attempt = createEntity("attempts", {
    question_id: payload.question_id,
    session_id: payload.session_id ?? null,
    attempt_number: attemptCount + 1,
    mode: payload.mode ?? "kill_zone",
    status: "Running",
    started_at: now(),
    time_target_seconds: payload.time_target_seconds ?? question.target_duration_seconds ?? (question.estimated_minutes ? question.estimated_minutes * 60 : 1500),
    confidence_before: payload.confidence_before ?? null
  });
  updateEntity("questions", question.id, { status: "Attempted" });
  return attempt;
}
function markAttempt(attemptId, patch) {
  const attempt = getEntity("attempts", attemptId);
  if (!attempt) throw new Error("Missing attempt");
  const endedAt = patch.ended_at ?? now();
  const duration = patch.duration_seconds ?? (attempt.started_at ? Math.max(0, Math.round((new Date(endedAt).getTime() - new Date(attempt.started_at).getTime()) / 1e3)) : null);
  const marks = Number(patch.marks_available ?? attempt.marks_available ?? 0);
  const score = patch.score_raw !== void 0 && marks > 0 ? Math.round(Number(patch.score_raw) / marks * 100) : patch.score_percent;
  const result = patch.result ?? attempt.result;
  const updated = updateEntity("attempts", attemptId, {
    ...patch,
    result,
    ended_at: endedAt,
    duration_seconds: duration,
    score_percent: score ?? null,
    status: "Marked",
    completed: true
  });
  createEntity("marking_records", {
    attempt_id: attemptId,
    question_id: attempt.question_id,
    score_raw: patch.score_raw ?? null,
    marks_available: marks || null,
    score_percent: score ?? null,
    first_wrong_line: patch.first_wrong_line ?? null,
    notes: patch.notes ?? null,
    title: `Marking for ${attempt.title ?? attempt.id}`
  });
  const reattemptDue = ["shaky", "failed", "abandoned"].includes(String(result)) || score !== void 0 && Number(score) < 70;
  updateEntity("questions", attempt.question_id, {
    status: reattemptDue ? "Reattempt Due" : "Marked",
    retest_due_at: reattemptDue ? addDays(2) : null
  });
  return updated;
}
function exportAiBundle(attemptId) {
  const attempt = getEntity("attempts", attemptId);
  if (!attempt) throw new Error("Missing attempt");
  const question = getEntity("questions", attempt.question_id);
  const bundle = `# AI Marking Bundle

## Question Metadata
- ID: ${question?.id ?? attempt.question_id}
- Paper: ${question?.paper_number ?? "unknown"}
- Year: ${question?.year ?? "unknown"}
- Question: ${question?.question_number ?? "unknown"}${question?.subquestion ?? ""}
- Topic tags: ${(question?.topic_tags ?? []).join(", ")}
- Target time: ${attempt.time_target_seconds ?? question?.target_duration_seconds ?? "unknown"} seconds

## Question Text
${question?.clean_latex ?? question?.clean_text ?? question?.raw_text ?? question?.prompt_text ?? "Paste question text here."}

## My Attempt
Paste or describe the attempt here. If a scan is attached in Schols OS, refer to it by filename.

## Marking Request
Mark brutally as a strict Schols examiner. Return:
1. Score out of available marks.
2. First wrong line.
3. Exact marks lost.
4. Error taxonomy.
5. Correct exam-script solution.
6. Minimal drill to prevent recurrence.
7. JSON block matching the Schols OS AI feedback schema.`;
  const file = import_path.default.join(currentWorkspacePath, "exports", "ai_handoff_bundles", `${attempt.id}.md`);
  import_fs.default.mkdirSync(import_path.default.dirname(file), { recursive: true });
  import_fs.default.writeFileSync(file, bundle, "utf8");
  appendActivity("attempts", attemptId, "ai_bundle.exported", { file });
  return { bundle, file };
}
function importAiFeedback(jsonText) {
  const feedback = JSON.parse(jsonText);
  const attempt = markAttempt(feedback.attemptId, {
    score_raw: feedback.scoreRaw,
    marks_available: feedback.marksAvailable,
    score_percent: feedback.scorePercent,
    first_wrong_line: feedback.firstWrongLine,
    notes: feedback.summary,
    ai_marked: true
  });
  const errors = (feedback.errors ?? []).map(
    (item) => createEntity("errors", {
      attempt_id: feedback.attemptId,
      question_id: feedback.questionId,
      error_type: item.errorType,
      error_subtype: item.errorSubtype,
      severity: item.severity,
      root_cause: item.rootCause,
      lost_marks_estimate: item.lostMarksEstimate,
      fix_action: item.fixAction,
      retest_due_at: addDays(2)
    })
  );
  return { attempt, errors };
}
function resolveError(errorId, resolutionAttemptId, overrideReason) {
  const error = getEntity("errors", errorId);
  if (!error) throw new Error("Missing error");
  if (!resolutionAttemptId && !overrideReason) {
    throw new Error("Resolving an error requires a linked retest attempt or an explicit override reason.");
  }
  return updateEntity("errors", errorId, {
    status: "Resolved",
    resolved_at: now(),
    resolution_attempt_id: resolutionAttemptId ?? null,
    resolution_override_reason: overrideReason ?? null
  });
}
function reopenError(errorId) {
  const error = getEntity("errors", errorId);
  return updateEntity("errors", errorId, {
    status: "Recurring",
    resolved_at: null,
    recurrence_count: Number(error?.recurrence_count ?? 0) + 1,
    retest_due_at: addDays(1)
  });
}
function queueDueDrills(limit = 20) {
  const today = dayKey();
  return state.drill_items.filter((item) => !item.archived_at && (!item.next_due_at || String(item.next_due_at).slice(0, 10) <= today)).slice(0, limit);
}
function drillsBattleStations() {
  const today = dayKey();
  const topics = allTopics();
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion);
  const drillItems = state.drill_items.filter((item) => !item.archived_at);
  const legacyDrills = state.drills.filter((item) => !item.archived_at);
  const topicQuestions = /* @__PURE__ */ new Map();
  for (const topic of topics) {
    const ids = new Set(
      questions.filter(
        (question) => question.topic_id === topic.id || question.tags.includes(topic.topic_name) || question.tags.includes(topic.topic_family ?? "")
      ).map((question) => question.id)
    );
    topicQuestions.set(topic.id, ids);
  }
  const typeKey = (value) => {
    const raw = String(value ?? "flash").toLowerCase();
    if (raw.includes("deriv")) return "derivation";
    if (raw.includes("recall")) return "recall";
    return "flash";
  };
  const tally = (items) => {
    const counts = { flash: 0, recall: 0, derivation: 0 };
    for (const item of items) counts[typeKey(item.drill_type ?? item.format)] += 1;
    return counts;
  };
  return topics.map((topic) => {
    const questionIds = topicQuestions.get(topic.id) ?? /* @__PURE__ */ new Set();
    const items = drillItems.filter(
      (item) => item.topic_node_id === topic.id || item.question_id && questionIds.has(String(item.question_id))
    );
    const legacy = legacyDrills.filter(
      (item) => item.topic_id === topic.id || item.parent_question_id && questionIds.has(String(item.parent_question_id))
    );
    const allTopicDrills = [...items, ...legacy];
    const totals = tally(allTopicDrills);
    const due = tally(allTopicDrills.filter((item) => !item.next_due_at || String(item.next_due_at).slice(0, 10) <= today));
    const mastered = tally(allTopicDrills.filter((item) => Number(item.streak ?? 0) >= 3));
    const totalCount = totals.flash + totals.recall + totals.derivation;
    const masteredCount = mastered.flash + mastered.recall + mastered.derivation;
    const health_score = totalCount ? Math.round(masteredCount / totalCount * 100) : 0;
    return {
      topic_id: topic.id,
      topic_name: topic.topic_name,
      paper_number: topic.paper_number,
      topic_family: topic.topic_family,
      rote_score: topic.rote_score,
      flash_total: totals.flash,
      flash_mastered: mastered.flash,
      flash_due: due.flash,
      recall_total: totals.recall,
      recall_mastered: mastered.recall,
      recall_due: due.recall,
      derivation_total: totals.derivation,
      derivation_mastered: mastered.derivation,
      derivation_due: due.derivation,
      health_score,
      needs_generation: totals.flash === 0 || totals.recall === 0 || totals.derivation === 0
    };
  }).sort((a, b) => (a.paper_number ?? 99) - (b.paper_number ?? 99) || a.topic_name.localeCompare(b.topic_name));
}
function drillsKillQueue() {
  const today = dayKey();
  const topics = allTopics();
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion);
  const questionById = new Map(questions.map((question) => [question.id, question]));
  const dueItems = allDrills().filter((item) => !item.next_due_at || String(item.next_due_at).slice(0, 10) <= today);
  const by_type = { flash: 0, recall: 0, derivation: 0 };
  const by_paper = {};
  const items = dueItems.map((item) => {
    const drill_type = String(item.drill_type ?? "flash");
    const type = drill_type.toLowerCase().includes("deriv") ? "derivation" : drill_type.toLowerCase().includes("recall") ? "recall" : "flash";
    by_type[type] += 1;
    const topic = item.topic_id ? topicById.get(String(item.topic_id)) : void 0;
    const question = item.parent_question_id ? questionById.get(String(item.parent_question_id)) : void 0;
    const paperNumber = topic?.paper_number ?? question?.paper_number ?? item.paper_number;
    if (paperNumber !== void 0) {
      const key = String(paperNumber);
      by_paper[key] = (by_paper[key] ?? 0) + 1;
    }
    return {
      id: String(item.id),
      prompt: String(item.prompt_latex ?? ""),
      answer: item.answer_latex ? String(item.answer_latex) : void 0,
      drill_type,
      topic_name: topic?.topic_name ?? void 0,
      paper_number: paperNumber,
      next_due_at: item.next_due_at ?? void 0
    };
  });
  return {
    total_due: items.length,
    by_type,
    by_paper,
    items
  };
}
function vaultQuestionMatrix(paper_number) {
  const questions = state.questions.filter((q) => !q.archived_at && (paper_number == null || Number(q.paper_number) === Number(paper_number)));
  if (!questions.length) return { years: [], slots: [], cells: [] };
  const yearsSet = /* @__PURE__ */ new Set();
  const slotsSet = /* @__PURE__ */ new Set();
  for (const q of questions) {
    if (q.year) yearsSet.add(Number(q.year));
    const slot = `${q.question_number ?? "?"}${q.subquestion ?? ""}`;
    slotsSet.add(slot);
  }
  const years = Array.from(yearsSet).sort((a, b) => a - b);
  const slots = Array.from(slotsSet).sort();
  const cells = slots.map(() => years.map(() => ({ year: null, question_number: null, subquestion: null, question_id: null, last_result: null, attempt_count: 0, error_count: 0, retest_due_at: null, topic_name: null, priority_score: 0 })));
  for (let si = 0; si < slots.length; si++) {
    for (let yi = 0; yi < years.length; yi++) {
      const year = years[yi];
      const slot = slots[si];
      const q = questions.find((qq) => Number(qq.year) === Number(year) && `${qq.question_number}${qq.subquestion ?? ""}` === slot);
      if (q) {
        const attempts = state.attempts.filter((a) => a.question_id === q.id);
        const lastAttempt = attempts.sort((a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? ""))[attempts.length - 1];
        const last_result = lastAttempt ? lastAttempt.result ?? null : null;
        const error_count = state.errors.filter((e) => e.question_id === q.id && e.status !== "Resolved").length;
        cells[si][yi] = {
          year,
          question_number: q.question_number,
          subquestion: q.subquestion ?? null,
          question_id: q.id,
          last_result,
          attempt_count: attempts.length,
          error_count,
          retest_due_at: q.retest_due_at ?? null,
          topic_name: q.topic_family ?? null,
          priority_score: q.priority_score ?? 0
        };
      } else {
        cells[si][yi] = {
          year,
          question_number: null,
          subquestion: null,
          question_id: null,
          last_result: null,
          attempt_count: 0,
          error_count: 0,
          retest_due_at: null,
          topic_name: null,
          priority_score: 0
        };
      }
    }
  }
  return { years, slots, cells };
}
function vaultNextQuestion() {
  const candidates = state.questions.filter((q) => !q.archived_at);
  function score(q) {
    let s = 0;
    if (q.retest_due_at) s += 100;
    const attempts = state.attempts.filter((a) => a.question_id === q.id);
    const last = attempts[attempts.length - 1];
    if (!last) s += 50;
    if (last && last.result === "failed") s += 80;
    if (last && last.result === "shaky") s += 40;
    const paperHealth = 50;
    s += (100 - paperHealth) * 0.4;
    const roi = Number(q.roi_score ?? 50);
    s += roi * 0.2;
    return s;
  }
  const picked = candidates.map((q) => ({ q, score: score(q) })).sort((a, b) => b.score - a.score)[0];
  return picked ? { question: picked.q, score: Math.round(picked.score) } : null;
}
function vaultTopicClusters() {
  const map = {};
  for (const q of state.questions) {
    const key = q.topic_family ?? q.domain_tag ?? "Ungrouped";
    map[key] = map[key] || [];
    map[key].push({ id: q.id, title: q.title ?? `${q.year} P${q.paper_number} Q${q.question_number}${q.subquestion ?? ""}`, last_result: null });
  }
  return Object.keys(map).map((k) => ({ topic_family: k, questions: map[k] }));
}
function vaultLogAttemptWithScreenshot(payload) {
  const attempt = createEntity("attempts", {
    question_id: payload.question_id,
    mode: "exam_simulation",
    status: "Marked",
    started_at: now(),
    ended_at: now(),
    duration_seconds: Number(payload.time_spent_seconds ?? 0),
    result: payload.result ?? "failed",
    marks_available: payload.marks_available ?? null,
    score_raw: payload.score_raw ?? null,
    notes: payload.notes ?? null
  });
  if (payload.dataUrl) {
    const m = String(payload.dataUrl).match(/^data:(.+);base64,(.*)$/);
    if (m) {
      const mime = m[1];
      const base64 = m[2];
      const buffer = Buffer.from(base64, "base64");
      const hash = import_crypto.default.createHash("sha256").update(buffer).digest("hex");
      const ext = mime === "image/png" ? ".png" : mime === "image/jpeg" ? ".jpg" : ".bin";
      const workspace = getWorkspace();
      const storedPath = import_path.default.join("materials", "screenshots", `${hash}${ext}`);
      const fullPath = import_path.default.join(workspace.path, storedPath);
      import_fs.default.mkdirSync(import_path.default.dirname(fullPath), { recursive: true });
      if (!import_fs.default.existsSync(fullPath)) import_fs.default.writeFileSync(fullPath, buffer);
      const attachment = createEntity("resource_attachments", {
        original_filename: `${hash}${ext}`,
        stored_path: storedPath,
        file_path: storedPath,
        mime_type: mime,
        hash,
        size_bytes: buffer.length,
        linked_entity_type: "attempt",
        linked_entity_id: attempt.id,
        title: "Attempt screenshot"
      });
      const att = createEntity("attempt_attachments", {
        attempt_id: attempt.id,
        question_id: payload.question_id,
        file_path: storedPath,
        file_type: "image",
        attachment_id: attachment.id,
        title: "Attempt screenshot"
      });
      updateEntity("attempts", attempt.id, { attachment_id: att.id });
    }
  }
  return attempt;
}
function examSimLaunch(payload) {
  const simId = id("SIM");
  const record = {
    id: simId,
    paper_number: payload.paper_number ?? null,
    year: payload.year ?? null,
    mode: payload.mode ?? "past_paper",
    timer_minutes: Number(payload.timer_minutes ?? 126),
    started_at: now(),
    ended_at: null,
    total_marks_available: payload.total_marks_available ?? null,
    total_marks_awarded: null,
    floor_threshold: payload.floor_threshold ?? 65,
    verdict: null,
    contamination_flag: payload.contamination_flag ? 1 : 0,
    notes: payload.notes ?? null,
    created_at: now(),
    updated_at: now()
  };
  if (sqlite) {
    const insert = sqlite.prepare(
      `INSERT INTO exam_simulations (id,paper_number,year,mode,timer_minutes,started_at,ended_at,total_marks_available,total_marks_awarded,floor_threshold,verdict,contamination_flag,notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );
    insert.run(
      record.id,
      record.paper_number,
      record.year,
      record.mode,
      record.timer_minutes,
      record.started_at,
      record.ended_at,
      record.total_marks_available,
      record.total_marks_awarded,
      record.floor_threshold,
      record.verdict,
      record.contamination_flag,
      record.notes,
      record.created_at,
      record.updated_at
    );
    if (Array.isArray(payload.questions)) {
      const qInsert = sqlite.prepare(
        `INSERT INTO exam_simulation_questions (id,sim_id,question_id,question_slot,question_order,started_at,ended_at,elapsed_seconds,target_seconds,status,marks_available,marks_awarded,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
      );
      for (const [idx, q] of payload.questions.entries()) {
        const qid = id("ESQ");
        qInsert.run(qid, simId, q.question_id ?? null, q.question_slot ?? String(idx + 1), idx + 1, null, null, null, q.target_seconds ?? null, "unseen", q.marks_available ?? null, null, now());
      }
    }
    return { ok: true, simId };
  }
  try {
    const file = import_path.default.join(currentWorkspacePath || ".", "exam_simulations", `${simId}.json`);
    import_fs.default.mkdirSync(import_path.default.dirname(file), { recursive: true });
    import_fs.default.writeFileSync(file, JSON.stringify(record, null, 2), "utf8");
    return { ok: true, simId };
  } catch (err) {
    throw new Error(String(err));
  }
}
function examSimUpdateQuestion(simId, payload) {
  if (!sqlite) throw new Error("SQLite required for examSim operations");
  const setParts = [];
  const params = [];
  for (const [k, v] of Object.entries(payload)) {
    setParts.push(`${k} = ?`);
    params.push(v);
  }
  params.push(payload.id ?? payload.question_row_id);
  const sql = `UPDATE exam_simulation_questions SET ${setParts.join(", ")}, created_at = created_at WHERE id = ?`;
  sqlite.prepare(sql).run(...params);
  return { ok: true };
}
function examSimComplete(simId, patch) {
  if (!sqlite) throw new Error("SQLite required for examSim operations");
  const nowTs = now();
  const stmt = sqlite.prepare(
    `UPDATE exam_simulations SET ended_at = ?, total_marks_awarded = ?, total_marks_available = ?, verdict = ?, updated_at = ? WHERE id = ?`
  );
  stmt.run(patch.ended_at ?? nowTs, patch.total_marks_awarded ?? null, patch.total_marks_available ?? null, patch.verdict ?? null, nowTs, simId);
  return { ok: true };
}
function examSimHistory(limit = 50) {
  if (!sqlite) return [];
  const rows = sqlite.prepare(`SELECT * FROM exam_simulations ORDER BY started_at DESC LIMIT ?`).all(limit);
  return rows;
}
function examSimResume(simId) {
  if (!sqlite) return null;
  const sim = sqlite.prepare(`SELECT * FROM exam_simulations WHERE id = ?`).get(simId);
  if (!sim) return null;
  const questions = sqlite.prepare(`SELECT * FROM exam_simulation_questions WHERE sim_id = ? ORDER BY question_order ASC`).all(simId);
  return { sim, questions };
}
function examSimScore(simId, marks) {
  if (!sqlite) throw new Error("SQLite required for examSim operations");
  const updateQ = sqlite.prepare(`UPDATE exam_simulation_questions SET marks_awarded = ?, marks_available = ? WHERE id = ?`);
  let totalAwarded = 0;
  let totalAvailable = 0;
  for (const m of marks) {
    updateQ.run(m.marks_awarded ?? null, m.marks_available ?? null, m.question_row_id);
    totalAwarded += Number(m.marks_awarded ?? 0);
    totalAvailable += Number(m.marks_available ?? 0);
  }
  const verdict = totalAvailable > 0 && Math.round(totalAwarded / totalAvailable * 100) >= 65 ? "cleared" : "below_floor";
  sqlite.prepare(`UPDATE exam_simulations SET total_marks_awarded = ?, total_marks_available = ?, verdict = ?, updated_at = ? WHERE id = ?`).run(totalAwarded, totalAvailable, verdict, now(), simId);
  return { ok: true, totalAwarded, totalAvailable, verdict };
}
function submitDrillResult(drillItemId, result, durationSeconds) {
  const table = getEntity("drill_items", drillItemId) ? "drill_items" : "drills";
  const item = getEntity(table, drillItemId);
  if (!item) throw new Error("Missing drill item");
  const interval = result === "pass" ? Math.min(30, Math.max(1, Number(item.interval_days ?? 1) * 2)) : result === "shaky" ? 1 : 0;
  const streak = result === "pass" ? Number(item.streak ?? 0) + 1 : 0;
  const updated = updateEntity(table, drillItemId, {
    last_result: result,
    last_attempted_at: now(),
    total_attempts: Number(item.total_attempts ?? 0) + 1,
    streak,
    interval_days: interval || 1,
    next_due_at: interval === 0 ? dayKey() : addDays(interval)
  });
  const drillResult = createEntity("drill_results", {
    drill_item_id: drillItemId,
    drill_id: drillItemId,
    question_id: item.question_id ?? item.parent_question_id ?? null,
    topic_id: item.topic_node_id ?? item.topic_id ?? null,
    result,
    duration_seconds: durationSeconds ?? null,
    title: `${result} - ${item.prompt ?? item.prompt_latex ?? drillItemId}`
  });
  return { item: updated, result: drillResult };
}
function morningKillTest() {
  return queueDueDrills(5);
}
function dashboardSummary() {
  const today = dayKey();
  const weekAgo = /* @__PURE__ */ new Date();
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);
  const weekIso = weekAgo.toISOString();
  const attemptsThisWeek = state.attempts.filter((attempt) => String(attempt.created_at) >= weekIso);
  const marked = attemptsThisWeek.filter((attempt) => attempt.status === "Marked" || attempt.status === "Reviewed");
  const dueErrors = state.errors.filter(
    (error) => !["Resolved", "Archived"].includes(error.status) && (!error.retest_due_at || String(error.retest_due_at) <= today)
  );
  const reattempts = state.questions.filter((question) => question.status === "Reattempt Due" || question.retest_due_at && question.retest_due_at <= today).sort((a, b) => {
    const priorityScore = { P0: 0, P1: 1, P2: 2, P3: 3, P4: 4 };
    return (priorityScore[a.priority ?? "P2"] ?? 2) - (priorityScore[b.priority ?? "P2"] ?? 2) || String(a.retest_due_at ?? "").localeCompare(String(b.retest_due_at ?? ""));
  });
  const weak = computeWeakPaper();
  const paperHealth = computePaperHealth();
  const activeSession = state.sessions.find((session) => session.status === "active") ?? null;
  const focusedMinutesToday = state.sessions.filter((session) => session.date === today || String(session.created_at ?? "").startsWith(today)).reduce((sum, session) => sum + Number(session.actual_duration_minutes ?? 0), 0);
  const dailyTargetHours = 12;
  const resolvedThisWeek = [...state.error_tallies, ...state.errors].filter((error) => error.resolved_at && String(error.resolved_at) >= weekIso).length;
  const recentErrors = [...state.error_tallies, ...state.errors].filter((error) => String(error.created_at ?? "") >= weekIso);
  const mostCommonErrorType = Object.entries(
    recentErrors.reduce((acc, error) => {
      const key = String(error.error_type ?? "unknown");
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1])[0]?.[0];
  const minutesByDay = state.sessions.filter((session) => String(session.created_at ?? "") >= weekIso).reduce((acc, session) => {
    const key = String(session.created_at ?? "").slice(0, 10);
    acc[key] = (acc[key] ?? 0) + Number(session.actual_duration_minutes ?? 0);
    return acc;
  }, {});
  const bestBlockDay = Object.entries(minutesByDay).sort((a, b) => b[1] - a[1])[0];
  const bestBlockSummary = bestBlockDay ? `${bestBlockDay[0]} \u2014 ${Math.round(bestBlockDay[1])} min` : "No sessions logged";
  const nextWeekPriority = weak?.label && mostCommonErrorType ? `${weak.label} + ${mostCommonErrorType}` : weak?.label ?? mostCommonErrorType ?? "Focus on weakest paper";
  const nextAction = activeSession?.title ?? (dueErrors.length ? `Retest ${dueErrors[0].title ?? dueErrors[0].error_type}` : reattempts.length ? `Reattempt ${reattempts[0].title}` : queueDueDrills(1)[0]?.prompt ? "Run Morning Kill Test" : "Import questions and start the first timed attempt");
  return {
    nextAction,
    weakPaper: weak,
    paperHealth,
    dueErrors: dueErrors.length,
    dueDrills: queueDueDrills(999).length,
    reattemptsDue: reattempts.length,
    reattemptQueue: reattempts.slice(0, 8).map((question) => ({
      id: question.id,
      title: question.title,
      paper_number: question.paper_number,
      retest_due_at: question.retest_due_at,
      priority: question.priority
    })),
    openAwardKillers: state.errors.filter((error) => error.severity === "award_killer" && !["Resolved", "Archived"].includes(error.status)).length,
    attemptsThisWeek: attemptsThisWeek.length,
    markedAttemptsThisWeek: marked.length,
    errorsResolvedThisWeek: resolvedThisWeek,
    mostCommonErrorType,
    bestBlockSummary,
    nextWeekPriority,
    focusedHoursThisWeek: state.sessions.filter((session) => String(session.created_at) >= weekIso).reduce((sum, session) => sum + Number(session.actual_duration_minutes ?? 0), 0) / 60,
    focusedHoursToday: focusedMinutesToday / 60,
    dailyTargetHours,
    dailyProgressPercent: Math.min(100, Math.round(focusedMinutesToday / (dailyTargetHours * 60) * 100)),
    questionsReady: state.questions.filter((question) => ["Ready", "Active", "Reattempt Due"].includes(question.status)).length,
    totalXp: state.rewards.reduce((sum, reward) => sum + Number(reward.xp_delta ?? 0), 0),
    activeSession,
    recentActivity: state.activity_events.slice(-12).reverse()
  };
}
function computeWeakPaper() {
  return computePaperHealth().sort((a, b) => a.health - b.health)[0];
}
function computePaperHealth() {
  const paperNumbers = Array.from(/* @__PURE__ */ new Set([...state.papers.map((paper) => paper.paper_number), ...state.questions.map((question) => question.paper_number)])).filter(Boolean);
  if (paperNumbers.length === 0) return [];
  return paperNumbers.map((paperNumber) => {
    const questions = state.questions.filter((question) => Number(question.paper_number) === Number(paperNumber));
    const attempts = state.attempts.filter((attempt) => questions.some((question) => question.id === attempt.question_id));
    const errors = state.errors.filter((error) => questions.some((question) => question.id === error.question_id) && !["Resolved", "Archived"].includes(error.status));
    const coverage = questions.length ? attempts.length / questions.length : 0;
    const avgScore = attempts.length > 0 ? attempts.reduce((sum, attempt) => sum + Number(attempt.score_percent ?? 0), 0) / attempts.length / 100 : 0;
    const errorPenalty = Math.min(1, errors.length / Math.max(1, questions.length));
    const health = Math.round(Math.max(0, Math.min(100, coverage * 35 + avgScore * 45 + (1 - errorPenalty) * 20)));
    return {
      paper_number: Number(paperNumber),
      label: `Paper ${paperNumber}`,
      health,
      reason: `${Math.round(coverage * 100)}% coverage, ${errors.length} open errors`
    };
  });
}
function asList(value) {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  if (typeof value === "string") return value.split(/[;|,]/).map((item) => item.trim()).filter(Boolean);
  return [];
}
function toSubject(record) {
  const idValue = String(record.subject_id ?? record.id ?? guessSubjectId(record.paper_number));
  return {
    id: idValue,
    name: String(record.subject_name ?? record.name ?? idValue),
    paper_number: record.paper_number ? Number(record.paper_number) : void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toPaper(record) {
  return {
    id: String(record.id),
    paper_name: String(record.paper_name ?? record.name ?? record.title ?? `Paper ${record.paper_number ?? "?"}`),
    paper_number: Number(record.paper_number ?? 0),
    subject_id: String(record.subject_id ?? guessSubjectId(record.paper_number)),
    subject_name: String(record.subject_name ?? record.module_code ?? record.subject_id ?? `Paper ${record.paper_number ?? "?"}`),
    source_type: String(record.source_type ?? "exam"),
    year: record.year ? Number(record.year) : void 0,
    collection_name: record.collection_name ?? void 0,
    duration_minutes: record.duration_minutes ? Number(record.duration_minutes) : void 0,
    total_marks: record.total_marks ? Number(record.total_marks) : void 0,
    notes: record.notes ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toTopic(record) {
  return {
    id: String(record.id),
    paper_number: record.paper_number ? Number(record.paper_number) : void 0,
    subject_id: record.subject_id ?? record.module_code ?? void 0,
    parent_topic_id: record.parent_topic_id ?? record.parent_topic ?? null,
    topic_name: String(record.topic_name ?? record.title ?? "Untitled topic"),
    topic_family: record.topic_family ?? record.domain_tag ?? void 0,
    roi: record.roi !== void 0 ? Number(record.roi) : record.roi_score !== void 0 ? Number(record.roi_score) : void 0,
    rote_score: record.rote_score !== void 0 ? Number(record.rote_score) : record.rote_mark !== void 0 ? Number(record.rote_mark) : void 0,
    notes: record.notes ?? record.mastery_standard ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toQuestion(record) {
  return {
    id: String(record.id),
    paper_id: String(record.paper_id ?? ""),
    paper_number: Number(record.paper_number ?? 0),
    subject_id: String(record.subject_id ?? guessSubjectId(record.paper_number)),
    year: record.year ? Number(record.year) : inferYear(record.paper_id, record.source_ref, record.source_document_id, record.title),
    source_type: String(record.source_type ?? "exam"),
    collection_name: record.collection_name ?? void 0,
    question_number: String(record.question_number ?? ""),
    subquestion: record.subquestion ?? void 0,
    topic_id: record.topic_id ?? record.primary_topic_id ?? void 0,
    question_type: record.question_type ?? record.asset_type ?? void 0,
    clean_latex: String(record.clean_latex ?? record.clean_text ?? record.raw_text ?? record.prompt_text ?? ""),
    notes: record.notes ?? void 0,
    marks: record.marks !== void 0 ? Number(record.marks) : record.marks_available !== void 0 ? Number(record.marks_available) : void 0,
    difficulty: record.difficulty !== void 0 ? Number(record.difficulty) : void 0,
    tags: asList(record.tags).length ? asList(record.tags) : [...asList(record.topic_tags), ...asList(record.technique_tags)],
    source_ref: record.source_ref ?? record.source_document_id ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function inferYear(...values) {
  for (const value of values) {
    const match = String(value ?? "").match(/\b(19|20)\d{2}\b/);
    if (match) return Number(match[0]);
  }
  return void 0;
}
function toDrill(record) {
  return {
    id: String(record.id),
    parent_question_id: record.parent_question_id ?? record.question_id ?? void 0,
    topic_id: record.topic_id ?? record.topic_node_id ?? void 0,
    paper_number: record.paper_number ? Number(record.paper_number) : void 0,
    subject_id: record.subject_id ?? void 0,
    drill_type: String(record.drill_type ?? "practice"),
    prompt_latex: String(record.prompt_latex ?? record.prompt ?? ""),
    answer_latex: record.answer_latex ?? record.answer ?? void 0,
    difficulty: record.difficulty !== void 0 ? Number(record.difficulty) : void 0,
    tags: asList(record.tags),
    source: record.source ?? record.source_type ?? void 0,
    next_due_at: record.next_due_at ?? void 0,
    last_result: record.last_result ?? void 0,
    total_attempts: record.total_attempts !== void 0 ? Number(record.total_attempts) : void 0,
    streak: record.streak !== void 0 ? Number(record.streak) : void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toAttempt(record) {
  const result = record.result ?? (record.score_percent !== void 0 ? Number(record.score_percent) >= 80 ? "solved" : Number(record.score_percent) >= 50 ? "shaky" : "failed" : record.status === "abandoned" ? "abandoned" : "shaky");
  return {
    id: String(record.id),
    question_id: String(record.question_id),
    result,
    duration_seconds: record.duration_seconds ? Number(record.duration_seconds) : void 0,
    comment: record.comment ?? record.reflection_short ?? record.next_action ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toErrorTally(record) {
  return {
    id: String(record.id),
    question_id: String(record.question_id),
    attempt_id: record.attempt_id ?? void 0,
    topic_id: record.topic_id ?? record.topic_node_id ?? void 0,
    error_type: String(record.error_type ?? "concept"),
    comment: String(record.comment ?? record.root_cause ?? ""),
    count: Number(record.count ?? 1),
    reattempt_due_at: record.reattempt_due_at ?? record.retest_due_at ?? void 0,
    resolved_at: record.resolved_at ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function toMaterial(record) {
  return {
    id: String(record.id),
    title: String(record.title ?? record.original_filename ?? "Material"),
    material_type: String(record.material_type ?? materialTypeFromPath(record.file_path ?? record.stored_path ?? record.url)),
    file_path: record.file_path ?? record.stored_path ?? void 0,
    url: record.url ?? void 0,
    paper_number: record.paper_number ? Number(record.paper_number) : void 0,
    subject_id: record.subject_id ?? void 0,
    topic_id: record.topic_id ?? void 0,
    question_id: record.question_id ?? (record.linked_entity_type === "question" ? record.linked_entity_id : void 0),
    sort_order: record.sort_order !== void 0 && record.sort_order !== null ? Number(record.sort_order) : void 0,
    tags: asList(record.tags),
    notes: record.notes ?? void 0,
    created_at: record.created_at ?? now(),
    updated_at: record.updated_at ?? now()
  };
}
function allSubjects() {
  const map = /* @__PURE__ */ new Map();
  for (const subject of state.subjects.map(toSubject)) map.set(subject.id, subject);
  for (const paper of state.papers.map(toPaper)) {
    if (!map.has(paper.subject_id)) {
      map.set(paper.subject_id, {
        id: paper.subject_id,
        name: paper.subject_name,
        paper_number: paper.paper_number,
        created_at: paper.created_at,
        updated_at: paper.updated_at
      });
    }
  }
  for (const question of state.questions.map(toQuestion)) {
    if (!map.has(question.subject_id)) {
      map.set(question.subject_id, {
        id: question.subject_id,
        name: question.subject_id,
        paper_number: question.paper_number,
        created_at: question.created_at,
        updated_at: question.updated_at
      });
    }
  }
  return [...map.values()].sort((a, b) => String(a.paper_number ?? 99).localeCompare(String(b.paper_number ?? 99)) || a.name.localeCompare(b.name));
}
function allTopics() {
  const topics = [...state.topics.filter((item) => !item.archived_at).map(toTopic)];
  for (const legacy of state.topic_nodes.filter((item) => !item.archived_at).map(toTopic)) {
    if (!topics.some((topic) => topic.id === legacy.id)) topics.push(legacy);
  }
  return topics;
}
function allDrills() {
  const drills = [...state.drills.filter((item) => !item.archived_at).map(toDrill)];
  for (const legacy of state.drill_items.filter((item) => !item.archived_at).map(toDrill)) {
    if (!drills.some((drill) => drill.id === legacy.id)) drills.push(legacy);
  }
  return drills;
}
function listDrills() {
  return allDrills().sort(
    (a, b) => String(a.paper_number ?? 99).localeCompare(String(b.paper_number ?? 99), void 0, { numeric: true }) || String(a.topic_id ?? "").localeCompare(String(b.topic_id ?? "")) || String(a.drill_type ?? "").localeCompare(String(b.drill_type ?? "")) || String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""))
  );
}
function allMaterials() {
  const materials = [...state.materials.filter((item) => !item.archived_at).map(toMaterial)];
  for (const attachment of state.resource_attachments.filter((item) => !item.archived_at).map(toMaterial)) {
    if (!materials.some((material) => material.id === attachment.id)) materials.push(attachment);
  }
  return materials;
}
function listSubjects() {
  return allSubjects();
}
function listVaultPapers() {
  return state.papers.map(toPaper);
}
function listPaperTree(filters = {}) {
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion);
  const attempts = state.attempts.map(toAttempt);
  const errors = [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)];
  const materials = allMaterials();
  const filteredQuestions = questions.filter((question) => {
    if (filters.paper_number && Number(question.paper_number) !== Number(filters.paper_number)) return false;
    if (filters.subject_id && question.subject_id !== filters.subject_id) return false;
    if (filters.source_type && question.source_type !== filters.source_type) return false;
    if (filters.year_or_collection) {
      const key = question.year ? String(question.year) : question.collection_name ?? "";
      if (key !== String(filters.year_or_collection)) return false;
    }
    return true;
  });
  const metricFor = (items) => ({
    questions: items.length,
    attempted: attempts.filter((attempt) => items.some((question) => question.id === attempt.question_id)).length,
    errors: errors.filter((error) => items.some((question) => question.id === error.question_id) && !error.resolved_at).reduce((sum, error) => sum + Number(error.count ?? 1), 0),
    neglected_days: neglectedDays(items, attempts)
  });
  const paperNumbers = Array.from(new Set(questions.map((question) => question.paper_number))).filter(Boolean);
  const papers = paperNumbers.map((paperNumber) => {
    const paperRecords = state.papers.map(toPaper).filter((paper) => Number(paper.paper_number) === Number(paperNumber));
    const base = paperRecords[0] ?? {
      id: `paper-${paperNumber}`,
      paper_name: `Paper ${paperNumber}`,
      paper_number: Number(paperNumber),
      subject_id: guessSubjectId(paperNumber),
      subject_name: `Paper ${paperNumber}`,
      source_type: "exam",
      created_at: now(),
      updated_at: now()
    };
    return { ...base, ...metricFor(questions.filter((question) => question.paper_number === paperNumber)) };
  });
  const subjects = allSubjects().filter((subject) => !filters.paper_number || Number(subject.paper_number) === Number(filters.paper_number)).map((subject) => ({ ...subject, ...metricFor(questions.filter((question) => question.subject_id === subject.id)) }));
  const sources = Array.from(new Set(filteredQuestions.map((question) => question.source_type))).map((sourceType) => ({
    source_type: sourceType,
    label: sourceLabel(sourceType),
    ...metricFor(filteredQuestions.filter((question) => question.source_type === sourceType))
  }));
  const collections = Array.from(new Set(filteredQuestions.map((question) => question.year ? String(question.year) : question.collection_name ?? "Unsorted"))).map((key) => ({
    key,
    label: key,
    year: /^\d{4}$/.test(key) ? Number(key) : void 0,
    collection_name: /^\d{4}$/.test(key) ? void 0 : key,
    ...metricFor(filteredQuestions.filter((question) => (question.year ? String(question.year) : question.collection_name ?? "Unsorted") === key))
  }));
  const questionRows = filteredQuestions.map((question) => {
    const questionAttempts = attempts.filter((attempt) => attempt.question_id === question.id);
    const questionMaterials = materials.filter((material) => material.question_id === question.id).sort(materialSort);
    const images = questionMaterials.filter((material) => material.material_type === "image");
    const image = images[0];
    return {
      ...question,
      attempt_count: questionAttempts.length,
      error_count: errors.filter((error) => error.question_id === question.id && !error.resolved_at).length,
      last_result: questionAttempts.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]?.result,
      material_count: questionMaterials.length,
      image_material_id: image?.id,
      image_material_title: image?.title,
      image_materials: images.map((material) => ({
        id: material.id,
        title: material.title,
        sort_order: material.sort_order
      }))
    };
  }).sort(questionSort);
  return { papers, subjects, sources, collections, questions: questionRows };
}
function sourceLabel(sourceType) {
  const labels = {
    exam: "Core Exams",
    mock: "Mocks",
    diagnostic: "Diagnostics",
    tutorial: "Tutorials",
    class_test: "Class Tests",
    ai_simulated: "AI Simulated Papers"
  };
  return labels[sourceType] ?? sourceType;
}
function neglectedDays(questions, attempts) {
  const latest = attempts.filter((attempt) => questions.some((question) => question.id === attempt.question_id)).map((attempt) => new Date(attempt.created_at).getTime()).sort((a, b) => b - a)[0];
  if (!latest) return questions.length ? 999 : 0;
  return Math.max(0, Math.floor((Date.now() - latest) / 864e5));
}
var questionCollator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
function questionSort(a, b) {
  return compareQuestionNumber(a.question_number, b.question_number) || compareQuestionPart(a.subquestion, b.subquestion) || String(a.created_at ?? "").localeCompare(String(b.created_at ?? "")) || String(a.id).localeCompare(String(b.id));
}
function compareQuestionNumber(a, b) {
  const aNumber = firstNumber(a);
  const bNumber = firstNumber(b);
  if (aNumber !== null && bNumber !== null && aNumber !== bNumber) return aNumber - bNumber;
  if (aNumber !== null && bNumber === null) return -1;
  if (aNumber === null && bNumber !== null) return 1;
  return questionCollator.compare(normalizeQuestionToken(a), normalizeQuestionToken(b));
}
function compareQuestionPart(a, b) {
  const left = normalizeQuestionToken(a ?? "");
  const right = normalizeQuestionToken(b ?? "");
  if (!left && right) return -1;
  if (left && !right) return 1;
  return questionCollator.compare(left, right);
}
function firstNumber(value) {
  const match = String(value ?? "").match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}
function normalizeQuestionToken(value) {
  return String(value ?? "").trim().toLowerCase().replace(/^q/u, "").replace(/^[\s()[\]._-]+|[\s()[\]._-]+$/gu, "");
}
function questionRunKey(question) {
  const collection = question.year ? `year:${question.year}` : question.collection_name ? `collection:${question.collection_name}` : question.paper_id ? `paper:${question.paper_id}` : "unsorted";
  return [
    Number(question.paper_number || 0),
    question.subject_id || guessSubjectId(question.paper_number),
    question.source_type || "exam",
    collection
  ].join("|");
}
function listVaultTopics(filters = {}) {
  const topics = allTopics();
  if (!filters || Object.keys(filters).length === 0) return topics;
  return topics.filter((topic) => {
    if (filters.paper_number && Number(topic.paper_number) !== Number(filters.paper_number)) return false;
    if (filters.subject_id && topic.subject_id !== filters.subject_id) return false;
    if (filters.search) {
      const haystack = [topic.topic_name, topic.topic_family, topic.notes].join(" ").toLowerCase();
      if (!haystack.includes(String(filters.search).toLowerCase())) return false;
    }
    return true;
  });
}
function getTopicDetail(topicId) {
  const topic = allTopics().find((item) => item.id === topicId);
  if (!topic) throw new Error(`Missing topic ${topicId}`);
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion).filter((question) => question.topic_id === topic.id || question.tags.includes(topic.topic_name) || question.tags.includes(topic.topic_family ?? ""));
  const drills = allDrills().filter((drill) => drill.topic_id === topic.id || questions.some((question) => question.id === drill.parent_question_id));
  const errors = [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)].filter((error) => error.topic_id === topic.id || questions.some((question) => question.id === error.question_id));
  const materials = allMaterials().filter((material) => material.topic_id === topic.id || questions.some((question) => question.id === material.question_id));
  return {
    topic,
    questions,
    drills,
    errors,
    materials,
    metrics: {
      questions: questions.length,
      attempted: state.attempts.map(toAttempt).filter((attempt) => questions.some((question) => question.id === attempt.question_id)).length,
      errors: errors.length,
      neglected_days: neglectedDays(questions, state.attempts.map(toAttempt))
    }
  };
}
function getQuestionDetail(questionId) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId);
  if (!question) throw new Error(`Missing question ${questionId}`);
  const currentRunKey = questionRunKey(question);
  const paperQuestions = state.questions.filter((item) => !item.archived_at).map(toQuestion).filter((item) => questionRunKey(item) === currentRunKey).sort(questionSort);
  const index = paperQuestions.findIndex((item) => item.id === question.id);
  return {
    question,
    attempts: state.attempts.map(toAttempt).filter((attempt) => attempt.question_id === question.id),
    errors: [...state.error_tallies.map(toErrorTally), ...state.errors.map(toErrorTally)].filter((error) => error.question_id === question.id),
    drills: listQuestionDrills(question.id),
    materials: listMaterialsForContext({ linked_type: "question", linked_id: question.id }),
    similar: listSimilarQuestions(question.id),
    previous: paperQuestions[index - 1] ?? null,
    next: paperQuestions[index + 1] ?? null
  };
}
function listSimilarQuestions(questionId) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId);
  if (!question) return [];
  return state.questions.filter((item) => !item.archived_at).map(toQuestion).filter((item) => item.id !== question.id).filter((item) => item.question_type === question.question_type || item.topic_id === question.topic_id || item.tags.some((tag) => question.tags.includes(tag))).slice(0, 20);
}
function listQuestionDrills(questionId) {
  const question = state.questions.filter((item) => !item.archived_at).map(toQuestion).find((item) => item.id === questionId);
  if (!question) return [];
  return allDrills().filter((drill) => drill.parent_question_id === questionId || drill.topic_id === question.topic_id || drill.tags.some((tag) => question.tags.includes(tag))).sort(
    (a, b) => Number(a.parent_question_id !== questionId) - Number(b.parent_question_id !== questionId) || String(a.drill_type ?? "").localeCompare(String(b.drill_type ?? "")) || String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""))
  ).slice(0, 30);
}
function createAttemptSimple(payload) {
  const question = state.questions.find((item) => item.id === payload.question_id);
  if (!question) throw new Error(`Missing question ${payload.question_id}`);
  const active = getActiveSession().session;
  const durationSeconds = Number(payload.duration_seconds ?? active?.elapsed_seconds ?? elapsedForSession(active) ?? 0) || void 0;
  const attempt = createEntity("attempts", {
    question_id: payload.question_id,
    result: payload.result,
    duration_seconds: durationSeconds,
    comment: payload.comment ?? null,
    status: "completed",
    mode: "paper_first",
    title: `${payload.result} - ${question.title ?? question.id}`
  });
  if (payload.result === "solved") {
    updateEntity("questions", payload.question_id, { status: "Marked", retest_due_at: null });
  } else {
    updateEntity("questions", payload.question_id, { status: "Reattempt Due", retest_due_at: addDays(payload.result === "shaky" ? 3 : 1) });
  }
  return toAttempt(attempt);
}
function createErrorTallySimple(payload) {
  const existing = state.error_tallies.find(
    (item) => item.question_id === payload.question_id && item.error_type === payload.error_type && String(item.comment ?? "").trim() === String(payload.comment ?? "").trim() && !item.resolved_at
  );
  if (existing) {
    return toErrorTally(updateEntity("error_tallies", existing.id, { count: Number(existing.count ?? 1) + 1, reattempt_due_at: payload.reattempt_due_at ?? existing.reattempt_due_at }));
  }
  const question = state.questions.find((item) => item.id === payload.question_id);
  const tally = createEntity("error_tallies", {
    question_id: payload.question_id,
    attempt_id: payload.attempt_id ?? null,
    topic_id: payload.topic_id ?? question?.topic_id ?? question?.primary_topic_id ?? null,
    error_type: payload.error_type,
    comment: payload.comment,
    count: 1,
    reattempt_due_at: payload.reattempt_due_at ?? addDays(1)
  });
  if (question) updateEntity("questions", question.id, { status: "Reattempt Due", retest_due_at: tally.reattempt_due_at });
  return toErrorTally(tally);
}
function listErrorTallies(filters = {}) {
  return state.error_tallies.map(toErrorTally).filter((error) => {
    if (filters.question_id && error.question_id !== filters.question_id) return false;
    if (filters.topic_id && error.topic_id !== filters.topic_id) return false;
    return true;
  });
}
function resolveErrorTally(errorId) {
  return toErrorTally(updateEntity("error_tallies", errorId, { resolved_at: now() }));
}
function listReattemptQueueSimple() {
  const today = dayKey();
  const attempts = state.attempts.map(toAttempt);
  const errors = state.error_tallies.map(toErrorTally);
  return state.questions.filter((item) => !item.archived_at).map(toQuestion).flatMap((question) => {
    const latest = attempts.filter((attempt) => attempt.question_id === question.id).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
    const questionErrors = errors.filter((error) => error.question_id === question.id && !error.resolved_at);
    const dueError = questionErrors.find((error) => !error.reattempt_due_at || String(error.reattempt_due_at) <= today);
    const badAttempt = latest && ["shaky", "failed", "abandoned"].includes(String(latest.result));
    if (!badAttempt && !dueError && questionErrors.reduce((sum, error) => sum + error.count, 0) < 3) return [];
    const reason = dueError ? `${dueError.error_type} error - ${dueError.comment}` : badAttempt ? `Last result was ${latest.result}` : "High error tally";
    return [{
      question,
      reason,
      error_id: dueError?.id,
      error_type: dueError?.error_type,
      error_comment: dueError?.comment,
      error_count: questionErrors.reduce((sum, error) => sum + error.count, 0),
      last_result: latest?.result,
      due_at: dueError?.reattempt_due_at
    }];
  }).sort((a, b) => String(a.due_at ?? "").localeCompare(String(b.due_at ?? "")) || b.error_count - a.error_count);
}
function snoozeReattempt(payload) {
  return updateEntity("error_tallies", payload.error_id, { reattempt_due_at: payload.reattempt_due_at });
}
function listMaterialsForContext(payload) {
  const linkedType = payload.linked_type ?? payload.linkedType;
  const linkedId = payload.linked_id ?? payload.linkedId;
  return allMaterials().filter((material) => {
    if (!linkedType || !linkedId) return true;
    if (linkedType === "question" && material.question_id === linkedId) return true;
    if (linkedType === "topic" && material.topic_id === linkedId) return true;
    if (linkedType === "paper" && String(material.paper_number) === String(linkedId)) return true;
    return state.material_links.some((link) => link.material_id === material.id && link.linked_type === linkedType && link.linked_id === linkedId);
  }).sort(materialSort);
}
function materialSort(a, b) {
  const aOrder = a.sort_order ?? Number.MAX_SAFE_INTEGER;
  const bOrder = b.sort_order ?? Number.MAX_SAFE_INTEGER;
  return aOrder - bOrder || String(a.created_at ?? "").localeCompare(String(b.created_at ?? "")) || a.title.localeCompare(b.title);
}
function listPlanBlocks(filters = {}) {
  const start = filters.start_at ? String(filters.start_at) : "";
  const end = filters.end_at ? String(filters.end_at) : "";
  return state.plan_blocks.filter((block) => !block.archived_at).filter((block) => !start || String(block.end_at ?? block.start_at) >= start).filter((block) => !end || String(block.start_at) <= end).sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)));
}
function createPlanBlock(payload) {
  return createEntity("plan_blocks", payload);
}
function updatePlanBlock(blockId, patch) {
  return updateEntity("plan_blocks", blockId, patch);
}
function deletePlanBlock(blockId) {
  return archiveEntity("plan_blocks", blockId);
}
function getActiveSession() {
  const activeRaw = state.sessions.find((session2) => session2.status === "active") ?? state.sessions.find((session2) => session2.status === "paused") ?? null;
  const session = activeRaw ? {
    id: String(activeRaw.id),
    active_question_id: activeRaw.active_question_id ?? activeRaw.question_id ?? void 0,
    active_plan_block_id: activeRaw.active_plan_block_id ?? void 0,
    title: String(activeRaw.title ?? "Active work"),
    started_at: activeRaw.started_at ?? void 0,
    paused_at: activeRaw.paused_at ?? void 0,
    completed_at: activeRaw.completed_at ?? void 0,
    elapsed_seconds: elapsedForSession(activeRaw),
    status: activeRaw.status,
    created_at: activeRaw.created_at,
    updated_at: activeRaw.updated_at
  } : null;
  const question = session?.active_question_id ? state.questions.map(toQuestion).find((item) => item.id === session.active_question_id) ?? null : null;
  const planBlock = session?.active_plan_block_id ? state.plan_blocks.find((item) => item.id === session.active_plan_block_id) ?? null : null;
  return { session, question, plan_block: planBlock };
}
function elapsedForSession(session) {
  const base = Number(session?.elapsed_seconds ?? 0);
  if (!session?.started_at || session.status === "paused") return base;
  return base + Math.max(0, Math.floor((Date.now() - new Date(session.started_at).getTime()) / 1e3));
}
function startSessionForQuestion(payload) {
  const question = state.questions.map(toQuestion).find((item) => item.id === payload.question_id);
  if (!question) throw new Error(`Missing question ${payload.question_id}`);
  for (const session of state.sessions.filter((item) => item.status === "active")) {
    updateEntity("sessions", session.id, { status: "paused", paused_at: now(), elapsed_seconds: elapsedForSession(session) });
  }
  createEntity("sessions", {
    active_question_id: question.id,
    active_plan_block_id: payload.plan_block_id ?? null,
    title: `Attempt ${question.question_number}${question.subquestion ?? ""}`,
    status: "active",
    started_at: now(),
    planned_duration_minutes: payload.planned_duration_minutes ?? 25,
    session_type: "Question"
  });
  updateEntity("questions", question.id, { status: "Active" });
  return getActiveSession();
}
function pauseActiveSession() {
  const active = state.sessions.find((session) => session.status === "active");
  if (!active) return getActiveSession();
  updateEntity("sessions", active.id, { status: "paused", paused_at: now(), elapsed_seconds: elapsedForSession(active) });
  return getActiveSession();
}
function resumeActiveSession() {
  const active = state.sessions.find((session) => session.status === "paused");
  if (!active) return getActiveSession();
  updateEntity("sessions", active.id, { status: "active", started_at: now(), paused_at: null });
  return getActiveSession();
}
function completeActiveSession() {
  const active = state.sessions.find((session) => ["active", "paused"].includes(session.status));
  if (!active) return getActiveSession();
  const elapsed = elapsedForSession(active);
  updateEntity("sessions", active.id, {
    status: "completed",
    completed_at: now(),
    elapsed_seconds: elapsed,
    actual_duration_minutes: Math.max(1, Math.round(elapsed / 60))
  });
  return getActiveSession();
}
function abandonActiveSession() {
  const active = state.sessions.find((session) => ["active", "paused"].includes(session.status));
  if (!active) return getActiveSession();
  const elapsed = elapsedForSession(active);
  updateEntity("sessions", active.id, {
    status: "abandoned",
    completed_at: now(),
    elapsed_seconds: elapsed,
    actual_duration_minutes: Math.max(1, Math.round(elapsed / 60))
  });
  return getActiveSession();
}
function simplifiedAnalytics() {
  const tree = listPaperTree();
  const topics = allTopics();
  const questions = state.questions.filter((item) => !item.archived_at).map(toQuestion);
  const attempts = state.attempts.map(toAttempt);
  const errors = state.error_tallies.map(toErrorTally);
  const errorsByType = Array.from(errors.reduce((acc, error) => acc.set(error.error_type, (acc.get(error.error_type) ?? 0) + error.count), /* @__PURE__ */ new Map())).map(([error_type, count]) => ({ error_type, count }));
  const errorsByTopic = topics.map((topic) => ({
    topic_id: topic.id,
    topic_name: topic.topic_name,
    count: errors.filter((error) => error.topic_id === topic.id).reduce((sum, error) => sum + error.count, 0)
  })).filter((item) => item.count > 0);
  const attemptsByDay = Array.from({ length: 28 }, (_, index) => {
    const date = /* @__PURE__ */ new Date();
    date.setUTCDate(date.getUTCDate() - (27 - index));
    const key = date.toISOString().slice(0, 10);
    const dayAttempts = attempts.filter((attempt) => String(attempt.created_at).startsWith(key));
    return {
      date: key,
      solved: dayAttempts.filter((attempt) => attempt.result === "solved").length,
      shaky: dayAttempts.filter((attempt) => attempt.result === "shaky").length,
      failed: dayAttempts.filter((attempt) => attempt.result === "failed").length,
      abandoned: dayAttempts.filter((attempt) => attempt.result === "abandoned").length
    };
  });
  const reattempts = listReattemptQueueSimple();
  return {
    neglectedPapers: tree.papers.map((paper) => ({ paper_number: paper.paper_number, label: paper.paper_name, neglected_days: paper.neglected_days ?? 0, questions: paper.questions, attempted: paper.attempted })),
    neglectedTopics: topics.map((topic) => {
      const topicQuestions = questions.filter((question) => question.topic_id === topic.id);
      return {
        topic_id: topic.id,
        topic_name: topic.topic_name,
        neglected_days: neglectedDays(topicQuestions, attempts),
        questions: topicQuestions.length,
        attempted: attempts.filter((attempt) => topicQuestions.some((question) => question.id === attempt.question_id)).length
      };
    }),
    errorsByType,
    errorsByTopic,
    attemptsByDay,
    reattemptLoad: {
      overdue: reattempts.filter((item) => item.due_at && item.due_at < dayKey()).length,
      dueToday: reattempts.filter((item) => !item.due_at || item.due_at <= dayKey()).length,
      highTally: reattempts.filter((item) => item.error_count >= 3).length
    },
    recentErrors: errors.slice(-20).reverse(),
    neverAttemptedQuestions: questions.filter((question) => !attempts.some((attempt) => attempt.question_id === question.id)).slice(0, 50)
  };
}
function logFocusEvent(payload) {
  return createEntity("focus_events", {
    session_id: payload.session_id,
    event_type: payload.event_type,
    occurred_at: now(),
    duration_seconds: payload.duration_seconds ?? null,
    notes: payload.notes ?? null,
    title: `Focus ${payload.event_type}`
  });
}
function emergencyUnlock(payload) {
  return createEntity("focus_events", {
    session_id: payload.session_id ?? null,
    event_type: "emergency_unlock",
    occurred_at: now(),
    notes: payload.reason ?? "Emergency unlock",
    title: "Emergency unlock"
  });
}
function configureRemote(remote) {
  updateWorkspaceConfig({ git_remote: remote });
  return getWorkspace();
}
function syncStatus() {
  const gitDir = import_path.default.join(currentWorkspacePath, ".git");
  return {
    initialized: import_fs.default.existsSync(gitDir),
    remote: workspaceConfig?.git_remote ?? null,
    lastSyncAt: workspaceConfig?.last_sync_at ?? null,
    storageMode: mode
  };
}
function runGit(args) {
  return (0, import_child_process.execFileSync)("git", args, {
    cwd: currentWorkspacePath,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  });
}
function runSync() {
  createSnapshot("pre-sync");
  const steps = [];
  try {
    if (!import_fs.default.existsSync(import_path.default.join(currentWorkspacePath, ".git"))) {
      runGit(["init"]);
      steps.push("git init");
    }
    const attributes = import_path.default.join(currentWorkspacePath, ".gitattributes");
    if (!import_fs.default.existsSync(attributes)) {
      import_fs.default.writeFileSync(attributes, "materials/** filter=lfs diff=lfs merge=lfs -text\n", "utf8");
      steps.push("created .gitattributes for Git LFS");
    }
    const remote = workspaceConfig?.git_remote;
    if (remote) {
      try {
        runGit(["remote", "add", "origin", remote]);
        steps.push("remote added");
      } catch {
        runGit(["remote", "set-url", "origin", remote]);
        steps.push("remote updated");
      }
      try {
        runGit(["pull", "--rebase", "--autostash", "origin", "main"]);
        steps.push("pulled remote events");
      } catch (error) {
        createConflictReport("pull-failed", error);
        steps.push("pull created conflict report");
      }
    }
    runGit(["add", "events", "materials", "founding_docs", "exports", "templates", WORKSPACE_CONFIG_NAME, ".gitattributes"]);
    try {
      runGit(["commit", "-m", `sync: schols workspace ${now()}`]);
      steps.push("committed local events");
    } catch {
      steps.push("nothing new to commit");
    }
    if (remote) {
      runGit(["branch", "-M", "main"]);
      runGit(["push", "-u", "origin", "main"]);
      steps.push("pushed to remote");
    }
    updateWorkspaceConfig({ last_sync_at: now() });
    createEntity("sync_events", {
      event_type: "git_sync",
      status: "ok",
      details_json: JSON.stringify({ steps }),
      title: "Git sync"
    });
    return { ok: true, steps };
  } catch (error) {
    createConflictReport("sync-failed", error);
    createEntity("sync_events", {
      event_type: "git_sync",
      status: "failed",
      details_json: JSON.stringify({ error: String(error), steps }),
      title: "Git sync failed"
    });
    return { ok: false, steps, error: String(error) };
  }
}
function createConflictReport(reason, error) {
  const file = import_path.default.join(currentWorkspacePath, "sync", "conflict_reports", `${reason}-${now().replace(/[:.]/g, "-")}.json`);
  writeJson(file, { reason, error: String(error), created_at: now() });
  createEntity("conflicts", {
    title: reason,
    status: "open",
    reason,
    report_path: file,
    details_json: JSON.stringify({ error: String(error) })
  });
}
function replayEvents() {
  const eventDir = import_path.default.join(currentWorkspacePath, "events");
  const seen = new Set(state.sync_events.map((event) => event.event_id).filter(Boolean));
  let imported = 0;
  for (const file of import_fs.default.readdirSync(eventDir).filter((item) => item.endsWith(".jsonl"))) {
    const lines = import_fs.default.readFileSync(import_path.default.join(eventDir, file), "utf8").split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      const event = JSON.parse(line);
      if (seen.has(event.eventId)) continue;
      const table = event.entityType;
      if (!entityTables.includes(table)) continue;
      if (event.action === "create") {
        const existing = getEntity(table, event.entityId);
        if (!existing) {
          state[table].push(event.payload);
          persistTable(table);
        }
      }
      if (event.action === "update") {
        const existing = getEntity(table, event.entityId);
        if (existing) updateEntity(table, event.entityId, event.payload);
      }
      createEntity("sync_events", {
        event_id: event.eventId,
        event_type: "event_replay",
        status: "ok",
        details_json: line,
        title: `Replay ${event.entityType}`
      });
      imported += 1;
    }
  }
  return { imported };
}
var TEMPLATE_FILES = {
  "papers.csv": `paper_id,paper_name,paper_number,subject_id,subject_name,source_type,year,collection_name,duration_minutes,total_marks,notes
P1-MATH-2024,Paper I Mathematics,1,MATH,Mathematics,exam,2024,Schols 2024,180,100,
P2-THERMO-TUT10,Paper II Thermodynamics Tutorial 10,2,THERMO,Thermodynamics,tutorial,,Tutorial 10,60,40,
`,
  "topics.csv": `topic_id,paper_number,subject_id,parent_topic_id,topic_name,topic_family,roi,rote_score,notes
TOPIC-VECTORS-001,1,MATH,,3D Vector Geometry,Linear Algebra,9,90,Common exam construction topic
TOPIC-THERMO-001,2,THERMO,,Thermal Expansion,Thermodynamics,8,70,Kelvin conversions and setup traps
`,
  "source_documents.csv": `source_document_id,title,doc_type,paper_number,year,module_code,file_path,ocr_status,page_count,notes
SRC-001,2024 Engineering Schols Paper II,past_paper,2,2024,,materials/papers/2024_paper_2.pdf,complete,12,
`,
  "questions.csv": `question_id,paper_id,paper_number,subject_id,year,source_type,collection_name,question_number,subquestion,topic_id,question_type,clean_latex,marks,difficulty,tags,source_ref
Q-2024-P1-01A,P1-MATH-2024,1,MATH,2024,exam,Schols 2024,1,a,TOPIC-VECTORS-001,line_equation,"Find the vector equation of the line through \\((1,2,3)\\) and \\((4,5,6)\\).",10,3,"vectors;line;points",Schols 2024 P1
Q-TUT10-THERMO-01,P2-THERMO-TUT10,2,THERMO,,tutorial,Tutorial 10,1,,TOPIC-THERMO-001,unit_conversion,"A gas volume is quoted at \\(25^\\circ C\\). Convert to Kelvin before using \\(pV=nRT\\).",8,2,"thermo;kelvin;setup",Tutorial 10
`,
  "topic_nodes.csv": `topic_id,paper_number,module_code,topic_name,parent_topic,topic_type,domain_tag,topic_family,technique_tags,asset_type,roi_band,roi_score,rote_mark,friction_score,exam_frequency,mastery_standard,target_reps,status
TOP-P3-CIR-001,3,1E6,Thevenin Equivalent,Circuit Theorems,problem_type,P3-Elec,T-AnalogueCircuits,Tech-TheveninTheorem,Type-PPQ,HIGH,90,75,35,7,timed_question,40,Active
`,
  "techniques.csv": `technique_id,name,domain_tag,topic_family,roi_band,rote_mark,first_principle,kill_test
TECH-THEVENIN,Tech-TheveninTheorem,P3-Elec,T-AnalogueCircuits,HIGH,80,"Linearity and source transformation","Reduce a 3-source circuit to Thevenin equivalent in 5 min"
`,
  "drill_items.csv": `drill_id,topic_node_id,paper_id,question_id,derivation_id,drill_type,prompt,answer,content_format,target_seconds,difficulty,next_due_at,tags
DRILL-001,TOP-P3-CIR-001,,,,flash,"State Thevenin theorem and write $V_{th}$ in terms of the open-circuit voltage.","Any linear network can be replaced by $V_{th}$ in series with $R_{th}$.",latex,5,2,2026-05-05,"circuits;thevenin"
`,
  "drills.csv": `drill_id,parent_question_id,topic_id,paper_number,subject_id,drill_type,prompt_latex,answer_latex,difficulty,tags,source
DRILL-Q-2024-P1-01A-001,Q-2024-P1-01A,TOPIC-VECTORS-001,1,MATH,similar_question,"Find the vector equation of a line through \\((0,1,2)\\) and \\((3,4,5)\\).","",3,"vectors;line;exam-like",AI generated from Q-2024-P1-01A
`,
  "derivations.csv": `derivation_id,topic_node_id,name,final_form,skeleton_steps,common_failures,prerequisites,content_format,mastery_state
DER-001,TOP-P2-BEAM-001,Euler-Bernoulli bending equation,"\\[\\frac{M}{I}=\\frac{\\sigma}{y}=\\frac{E}{R}\\]","Assume plane sections; relate strain to curvature; apply Hooke; connect stress resultants","Wrong neutral axis; wrong second moment","Hooke's law; curvature; moment of area",latex,Active
`,
  "attempts.csv": `attempt_id,question_id,session_id,attempt_number,mode,started_at,ended_at,duration_seconds,time_target_seconds,score_raw,marks_available,score_percent,used_notes,peeked_solution,completed,reflection_short,next_action
ATT-001,Q-2024-P2-03A,SES-001,1,kill_zone,2026-05-04T09:00:00.000Z,2026-05-04T09:27:00.000Z,1620,1500,12,20,60,false,false,true,"FBD setup wrong","Do 3 support reaction drills"
`,
  "errors.csv": `error_id,attempt_id,question_id,topic_node_id,error_type,error_subtype,severity,root_cause,lost_marks_estimate,fix_action,status,retest_due_at
ERR-001,ATT-001,Q-2024-P2-03A,TOP-P2-STAT-001,setup_failure,FBD_missing_force,award_killer,"Ignored horizontal reaction at pin",5,"Do 3 pin-support FBD drills",Open,2026-05-06
`,
  "error_tallies.csv": `error_id,question_id,attempt_id,topic_id,error_type,comment,count,reattempt_due_at,resolved_at
ERRT-Q-TUT10-THERMO-01-001,Q-TUT10-THERMO-01,,TOPIC-THERMO-001,memory,"forgot Kelvin conversion",1,2026-05-06,
`,
  "materials_manifest.csv": `attachment_id,original_filename,stored_path,mime_type,hash,size_bytes,linked_entity_type,linked_entity_id
ATTACH-001,2024_paper_2.pdf,materials/papers/2024_paper_2.pdf,application/pdf,,0,paper,PAPER-2024-2
`,
  "materials.csv": `material_id,title,material_type,file_path,url,paper_number,subject_id,topic_id,question_id,tags,notes
MAT-THERMO-TUT10,Thermo Tutorial 10,pdf,C:\\Schols\\Thermo\\Tutorial10.pdf,,2,THERMO,TOPIC-THERMO-001,,"tutorial;thermo",
`,
  "global_import_schema.csv": `kind,id,title,paper_number,year,question_number,subquestion,primary_topic_id,topic_name,domain_tag,topic_family,technique_tags,asset_type,content_format,text,source_document_id,linked_attachment_path,status,priority
topic,TOP-P2-STAT-001,Statics and support reactions,2,,,,,Statics and support reactions,P2-Mechanics,T-Statics-Structures,"Tech-FBD;Tech-Moments",Type-Topic,plain,,,,Active,P1
question,Q-2024-P2-03A,2024 P2 Q3a,2,2024,3,a,TOP-P2-STAT-001,,P2-Mechanics,T-Statics-Structures,"Tech-FBD;Tech-Moments",Type-PPQ,latex,"Find \\(R_A\\), \\(R_B\\), then derive \\[M(x)=R_Ax-\\frac{wx^2}{2}\\].",SRC-001,materials/screenshots/q-2024-p2-03a.png,Ready,P1
material,ATTACH-Q-2024-P2-03A,Question 3a diagram,2,2024,3,a,TOP-P2-STAT-001,,P2-Mechanics,T-Statics-Structures,Tech-FBD,Type-Diagram,plain,,SRC-001,materials/screenshots/q-2024-p2-03a.png,Ready,P2
`,
  "ai_marking_feedback.json": `{
  "questionId": "Q-2024-P2-03A",
  "attemptId": "ATT-001",
  "scoreRaw": 12,
  "marksAvailable": 20,
  "scorePercent": 60,
  "firstWrongLine": "Moment equation about A omitted horizontal reaction effect",
  "summary": "The method was mostly correct but the FBD setup missed a support reaction.",
  "errors": [
    {
      "errorType": "setup_failure",
      "errorSubtype": "FBD_missing_force",
      "severity": "award_killer",
      "rootCause": "Ignored horizontal reaction component at pin support",
      "lostMarksEstimate": 5,
      "fixAction": "Complete 3 pin-support FBD drills and reattempt a similar beam question in 48 hours"
    }
  ],
  "correctedSolutionMarkdown": "...",
  "nextAction": "Reattempt related support reaction question"
}
`,
  "founding_document_template.md": `---
topic_id: TOP-P3-CIR-001
status: draft
created_from: external_ai_handoff
last_reviewed: 2026-05-04
---

# Topic Name

## 1. What this topic is really about

## 2. First principles

## 3. Definitions

## 4. Formula bank

## 5. Derivations

## 6. Question archetypes

## 7. Exam script recipes

## 8. Common traps

## 9. Past-paper map

## 10. Minimum mastery standard

## 11. Kill-test standard

## 12. My best attempt links

## 13. Error history
`,
  "IMPORT_GUIDE.md": `# Schols OS Import Guide

Use these templates to bring your real documents into the app without committing private study material to the app source repo.

## Priority order
1. Import papers.csv.
2. Import source_documents.csv for PDFs/OCR files you already placed in the workspace materials folders.
3. Import topic_nodes.csv and techniques.csv.
4. Import questions.csv.
5. Import drill_items.csv and derivations.csv.
6. Import attempts.csv/errors.csv only if you are migrating prior work.

## Required idea
Every question should eventually have:
- paper_number, year, question_number, subquestion
- clean_text or raw_text
- primary_topic_id where known
- domain_tag
- topic_family
- up to two technique_tags
- asset_type
- difficulty
- estimated_minutes

## Global schema for crosslinking questions to topics
\`global_import_schema.csv\` is the planning sheet for a whole import batch. It is not imported directly; split or copy its rows into the real templates:
- \`kind=topic\` rows become \`topic_nodes.csv\`.
- \`kind=question\` rows become \`questions.csv\`.
- \`kind=material\` rows become \`materials_manifest.csv\`.

Schols OS links a question to a topic using this order:
1. Exact \`primary_topic_id\` equals the topic row's \`topic_id\`.
2. Same \`topic_family\`.
3. \`topic_tags\` contains the topic name, topic id, or topic family.
4. \`technique_tags\` overlap.

Use \`primary_topic_id\` whenever you know it. Use \`topic_family\` and \`technique_tags\` for broad search and weak-node analytics.

## LaTeX in CSV
Schols OS renders LaTeX in question prompts, Schols twists, drill prompts, drill answers, and error notes. Use standard delimiters:
- Inline maths: $M(x)$ or \\(M(x)\\)
- Display maths: $$E=mc^2$$ or \\[E=mc^2\\]

Put \`latex\` or \`markdown_latex\` in the optional \`content_format\` column when the row contains maths. The renderer still auto-detects delimiters, so older CSVs without that column continue to work.

CSV rules matter when importing exam papers:
- Quote any cell containing commas, line breaks, or display equations.
- Keep LaTeX backslashes as normal single backslashes, for example \\frac{dM}{dx}.
- If a text cell contains a literal double quote, write it twice inside the quoted CSV cell.

Example question cell:
"Show that \\(\\frac{dM}{dx}=V\\), then compute \\[M(x)=R_Ax-\\frac{wx^2}{2}\\]."

## Files
Store actual PDFs and images under materials/. The CSV should reference their workspace-relative paths.

## AI
No AI API is called by the app. Export AI handoff bundles, use external tools, then paste the JSON feedback using ai_marking_feedback.json as the shape.
`
};

// src/main/ipc/index.ts
var import_crypto2 = __toESM(require("crypto"));
var import_fs2 = __toESM(require("fs"));
var import_path2 = __toESM(require("path"));
var import_electron = require("electron");

// src/shared/ipc.ts
var IPC_CHANNELS = {
  app: {
    healthCheck: "app.healthCheck"
  },
  workspace: {
    get: "workspace.get",
    createDefault: "workspace.createDefault",
    setPath: "workspace.setPath",
    reveal: "workspace.reveal"
  },
  entities: {
    list: "entities.list",
    get: "entities.get",
    create: "entities.create",
    update: "entities.update",
    archive: "entities.archive",
    delete: "entities.delete"
  },
  vault: {
    subjects: "vault.subjects",
    papers: "vault.papers",
    paperTree: "vault.paperTree",
    nextQuestion: "vault.nextQuestion",
    questionMatrix: "vault.questionMatrix",
    logAttemptWithScreenshot: "vault.logAttemptWithScreenshot",
    topics: "vault.topics",
    topicDetail: "vault.topicDetail",
    topicClusters: "vault.topicClusters",
    questionDetail: "vault.questionDetail",
    similarQuestions: "vault.similarQuestions",
    questionDrills: "vault.questionDrills"
  },
  imports: {
    templates: "imports.templates",
    templateContent: "imports.templateContent",
    previewCsv: "imports.previewCsv",
    importCsv: "imports.importCsv",
    chooseCsvAndImport: "imports.chooseCsvAndImport",
    importAiFeedback: "imports.importAiFeedback",
    openStoredCsv: "imports.openStoredCsv",
    deleteStoredCsv: "imports.deleteStoredCsv"
  },
  sessions: {
    start: "sessions.start",
    pause: "sessions.pause",
    resume: "sessions.resume",
    completeSubtask: "sessions.completeSubtask",
    complete: "sessions.complete",
    abandon: "sessions.abandon"
  },
  attempts: {
    start: "attempts.start",
    create: "attempts.create",
    attachScreenshot: "attempts.attachScreenshot",
    listForQuestion: "attempts.listForQuestion",
    mark: "attempts.mark",
    exportAiBundle: "attempts.exportAiBundle"
  },
  errors: {
    tally: "errors.tally",
    listTallies: "errors.listTallies",
    listForQuestion: "errors.listForQuestion",
    resolve: "errors.resolve",
    reopen: "errors.reopen"
  },
  reattempts: {
    list: "reattempts.list",
    snooze: "reattempts.snooze"
  },
  drills: {
    list: "drills.list",
    queueDue: "drills.queueDue",
    submitResult: "drills.submitResult",
    morningKillTest: "drills.morningKillTest",
    battleStations: "drills.battleStations",
    killQueue: "drills.killQueue"
  },
  materials: {
    listForContext: "materials.listForContext",
    readDataUrl: "materials.readDataUrl",
    openPath: "materials.openPath",
    chooseAndImport: "materials.chooseAndImport",
    attachClipboardImage: "materials.attachClipboardImage",
    readAttachmentDataUrl: "materials.readAttachmentDataUrl",
    link: "materials.link"
  },
  plan: {
    listBlocks: "plan.listBlocks",
    createBlock: "plan.createBlock",
    updateBlock: "plan.updateBlock",
    deleteBlock: "plan.deleteBlock"
  },
  activeWork: {
    get: "activeWork.get",
    startQuestion: "activeWork.startQuestion",
    pause: "activeWork.pause",
    resume: "activeWork.resume",
    complete: "activeWork.complete",
    abandon: "activeWork.abandon"
  },
  analytics: {
    dashboard: "analytics.dashboard",
    progress: "analytics.progress"
  },
  examSim: {
    launch: "examSim.launch",
    updateQuestion: "examSim.updateQuestion",
    complete: "examSim.complete",
    score: "examSim.score",
    generateRepairPack: "examSim.generateRepairPack",
    history: "examSim.history",
    resume: "examSim.resume"
  },
  backup: {
    createSnapshot: "backup.createSnapshot",
    exportFull: "backup.exportFull",
    importFull: "backup.importFull"
  },
  sync: {
    status: "sync.status",
    configureRemote: "sync.configureRemote",
    run: "sync.run",
    replayEvents: "sync.replayEvents"
  },
  tools: {
    copyToClipboard: "tools.copyToClipboard"
  },
  settings: {
    list: "settings.list",
    set: "settings.set"
  },
  focus: {
    logEvent: "focus.logEvent",
    emergencyUnlock: "focus.emergencyUnlock"
  }
};

// src/main/ipc/index.ts
function registerIpcHandlers(ipcMain2) {
  ipcMain2.handle(IPC_CHANNELS.app.healthCheck, async () => {
    return { ok: true, ts: Date.now(), db: await healthCheck() };
  });
  ipcMain2.handle(IPC_CHANNELS.workspace.get, async () => getWorkspace());
  ipcMain2.handle(IPC_CHANNELS.workspace.createDefault, async () => createDefaultWorkspace());
  ipcMain2.handle(
    IPC_CHANNELS.workspace.setPath,
    async (_evt, payload) => setWorkspacePath(payload.path)
  );
  ipcMain2.handle(IPC_CHANNELS.workspace.reveal, async () => {
    await import_electron.shell.openPath(getWorkspace().path);
    return { ok: true };
  });
  ipcMain2.handle(
    IPC_CHANNELS.entities.list,
    async (_evt, payload) => listEntities(payload.table, payload.filters)
  );
  ipcMain2.handle(
    IPC_CHANNELS.entities.get,
    async (_evt, payload) => getEntity(payload.table, payload.id)
  );
  ipcMain2.handle(
    IPC_CHANNELS.entities.create,
    async (_evt, payload) => createEntity(payload.table, payload.data)
  );
  ipcMain2.handle(
    IPC_CHANNELS.entities.update,
    async (_evt, payload) => updateEntity(payload.table, payload.id, payload.patch)
  );
  ipcMain2.handle(
    IPC_CHANNELS.entities.archive,
    async (_evt, payload) => archiveEntity(payload.table, payload.id)
  );
  ipcMain2.handle(
    IPC_CHANNELS.entities.delete,
    async (_evt, payload) => {
      const fileResult = payload.deleteStoredFile ? deleteStoredFileForEntity(payload.id) : {};
      const deleteResult = deleteEntity(payload.table, payload.id);
      return { ...deleteResult, ...fileResult };
    }
  );
  ipcMain2.handle(IPC_CHANNELS.vault.subjects, async () => listSubjects());
  ipcMain2.handle(IPC_CHANNELS.vault.papers, async () => listVaultPapers());
  ipcMain2.handle(IPC_CHANNELS.vault.paperTree, async (_evt, payload) => listPaperTree(payload ?? {}));
  ipcMain2.handle(IPC_CHANNELS.vault.questionMatrix, async (_evt, payload) => vaultQuestionMatrix(payload?.paper_number));
  ipcMain2.handle(IPC_CHANNELS.vault.nextQuestion, async () => vaultNextQuestion());
  ipcMain2.handle(IPC_CHANNELS.vault.topicClusters, async () => vaultTopicClusters());
  ipcMain2.handle(IPC_CHANNELS.vault.topics, async (_evt, payload) => listVaultTopics(payload ?? {}));
  ipcMain2.handle(
    IPC_CHANNELS.vault.topicDetail,
    async (_evt, payload) => getTopicDetail(payload.topicId)
  );
  ipcMain2.handle(
    IPC_CHANNELS.vault.logAttemptWithScreenshot,
    async (_evt, payload) => vaultLogAttemptWithScreenshot(payload)
  );
  ipcMain2.handle(
    IPC_CHANNELS.vault.questionDetail,
    async (_evt, payload) => getQuestionDetail(payload.questionId)
  );
  ipcMain2.handle(
    IPC_CHANNELS.vault.similarQuestions,
    async (_evt, payload) => listSimilarQuestions(payload.questionId)
  );
  ipcMain2.handle(
    IPC_CHANNELS.vault.questionDrills,
    async (_evt, payload) => listQuestionDrills(payload.questionId)
  );
  ipcMain2.handle(
    IPC_CHANNELS.imports.templates,
    async () => Object.keys(TEMPLATE_FILES).map((name) => ({
      name,
      type: name.endsWith(".json") ? "json" : name.endsWith(".md") ? "markdown" : "csv"
    }))
  );
  ipcMain2.handle(IPC_CHANNELS.imports.templateContent, async (_evt, payload) => {
    const content = TEMPLATE_FILES[payload.name];
    if (!content) throw new Error(`Unknown template ${payload.name}`);
    return { name: payload.name, content };
  });
  ipcMain2.handle(
    IPC_CHANNELS.imports.previewCsv,
    async (_evt, payload) => previewCsv(payload.entity, payload.csvText)
  );
  ipcMain2.handle(
    IPC_CHANNELS.imports.importCsv,
    async (_evt, payload) => importCsv(payload.entity, payload.csvText, payload.conflict, {
      sourceName: payload.sourceName,
      sourceType: payload.sourceType ?? "paste"
    })
  );
  ipcMain2.handle(
    IPC_CHANNELS.imports.chooseCsvAndImport,
    async (_evt, payload) => {
      const result = await import_electron.dialog.showOpenDialog({
        title: `Import ${payload.entity} CSV`,
        filters: [{ name: "CSV", extensions: ["csv"] }],
        properties: ["openFile"]
      });
      if (result.canceled || !result.filePaths[0]) return { canceled: true };
      const filePath = result.filePaths[0];
      const csvText = import_fs2.default.readFileSync(filePath, "utf8");
      return importCsv(payload.entity, csvText, payload.conflict, {
        sourceName: import_path2.default.basename(filePath),
        sourcePath: filePath,
        sourceType: "file"
      });
    }
  );
  ipcMain2.handle(
    IPC_CHANNELS.imports.importAiFeedback,
    async (_evt, payload) => importAiFeedback(payload.jsonText)
  );
  ipcMain2.handle(IPC_CHANNELS.imports.openStoredCsv, async (_evt, payload) => {
    const { fullPath } = resolveStoredImportCsv(payload.batchId);
    const result = await import_electron.shell.openPath(fullPath);
    return { ok: result === "", error: result || void 0, filePath: fullPath };
  });
  ipcMain2.handle(IPC_CHANNELS.imports.deleteStoredCsv, async (_evt, payload) => {
    const { batch, fullPath } = resolveStoredImportCsv(payload.batchId);
    if (import_fs2.default.existsSync(fullPath)) {
      if (!import_fs2.default.statSync(fullPath).isFile()) throw new Error("Refusing to delete a non-file import path");
      import_fs2.default.rmSync(fullPath, { force: true });
    }
    updateEntity("import_batches", batch.id, {
      stored_csv_deleted_at: (/* @__PURE__ */ new Date()).toISOString(),
      deleted_csv_path: batch.stored_csv_path,
      stored_csv_path: null
    });
    return { ok: true, filePath: fullPath };
  });
  ipcMain2.handle(IPC_CHANNELS.sessions.start, async (_evt, payload) => startSession(payload));
  ipcMain2.handle(IPC_CHANNELS.sessions.pause, async (_evt, payload) => pauseSession(payload.id));
  ipcMain2.handle(IPC_CHANNELS.sessions.resume, async (_evt, payload) => resumeSession(payload.id));
  ipcMain2.handle(
    IPC_CHANNELS.sessions.completeSubtask,
    async (_evt, payload) => completeSubtask(payload.id, payload.actualSeconds)
  );
  ipcMain2.handle(
    IPC_CHANNELS.sessions.complete,
    async (_evt, payload) => completeSession(payload.id, payload.summary)
  );
  ipcMain2.handle(
    IPC_CHANNELS.sessions.abandon,
    async (_evt, payload) => updateEntity("sessions", payload.id, { status: "abandoned", summary: payload.reason })
  );
  ipcMain2.handle(IPC_CHANNELS.attempts.start, async (_evt, payload) => startAttempt(payload));
  ipcMain2.handle(IPC_CHANNELS.attempts.create, async (_evt, payload) => createAttemptSimple(payload));
  ipcMain2.handle(
    IPC_CHANNELS.attempts.listForQuestion,
    async (_evt, payload) => listEntities("attempts", { question_id: payload.questionId })
  );
  ipcMain2.handle(
    IPC_CHANNELS.attempts.attachScreenshot,
    async (_evt, payload) => attachAttemptScreenshot(payload)
  );
  ipcMain2.handle(
    IPC_CHANNELS.attempts.mark,
    async (_evt, payload) => markAttempt(payload.id, payload.patch)
  );
  ipcMain2.handle(
    IPC_CHANNELS.attempts.exportAiBundle,
    async (_evt, payload) => exportAiBundle(payload.id)
  );
  ipcMain2.handle(IPC_CHANNELS.errors.tally, async (_evt, payload) => createErrorTallySimple(payload));
  ipcMain2.handle(
    IPC_CHANNELS.errors.listTallies,
    async (_evt, payload) => listErrorTallies(payload ?? {})
  );
  ipcMain2.handle(
    IPC_CHANNELS.errors.listForQuestion,
    async (_evt, payload) => listErrorTallies({ question_id: payload.questionId })
  );
  ipcMain2.handle(
    IPC_CHANNELS.errors.resolve,
    async (_evt, payload) => payload.id.startsWith("ETAL") || getEntity("error_tallies", payload.id) ? resolveErrorTally(payload.id) : resolveError(payload.id, payload.resolutionAttemptId, payload.overrideReason)
  );
  ipcMain2.handle(IPC_CHANNELS.reattempts.list, async () => listReattemptQueueSimple());
  ipcMain2.handle(IPC_CHANNELS.reattempts.snooze, async (_evt, payload) => snoozeReattempt(payload));
  ipcMain2.handle(IPC_CHANNELS.activeWork.get, async () => getActiveSession());
  ipcMain2.handle(
    IPC_CHANNELS.activeWork.startQuestion,
    async (_evt, payload) => startSessionForQuestion(payload)
  );
  ipcMain2.handle(IPC_CHANNELS.activeWork.pause, async () => pauseActiveSession());
  ipcMain2.handle(IPC_CHANNELS.activeWork.resume, async () => resumeActiveSession());
  ipcMain2.handle(IPC_CHANNELS.activeWork.complete, async () => completeActiveSession());
  ipcMain2.handle(IPC_CHANNELS.activeWork.abandon, async () => abandonActiveSession());
  ipcMain2.handle(
    IPC_CHANNELS.plan.listBlocks,
    async (_evt, payload) => listPlanBlocks(payload ?? {})
  );
  ipcMain2.handle(IPC_CHANNELS.plan.createBlock, async (_evt, payload) => createPlanBlock(payload));
  ipcMain2.handle(
    IPC_CHANNELS.plan.updateBlock,
    async (_evt, payload) => updatePlanBlock(payload.id, payload.patch)
  );
  ipcMain2.handle(IPC_CHANNELS.plan.deleteBlock, async (_evt, payload) => deletePlanBlock(payload.id));
  ipcMain2.handle(IPC_CHANNELS.errors.reopen, async (_evt, payload) => reopenError(payload.id));
  ipcMain2.handle(IPC_CHANNELS.drills.queueDue, async (_evt, payload) => queueDueDrills(payload?.limit));
  ipcMain2.handle(IPC_CHANNELS.drills.list, async () => listDrills());
  ipcMain2.handle(
    IPC_CHANNELS.drills.submitResult,
    async (_evt, payload) => submitDrillResult(payload.id, payload.result, payload.durationSeconds)
  );
  ipcMain2.handle(IPC_CHANNELS.drills.morningKillTest, async () => morningKillTest());
  ipcMain2.handle(IPC_CHANNELS.drills.battleStations, async () => drillsBattleStations());
  ipcMain2.handle(IPC_CHANNELS.drills.killQueue, async () => drillsKillQueue());
  ipcMain2.handle(
    IPC_CHANNELS.materials.listForContext,
    async (_evt, payload) => listMaterialsForContext(payload ?? {})
  );
  ipcMain2.handle(IPC_CHANNELS.materials.chooseAndImport, async (_evt, payload) => {
    const result = await import_electron.dialog.showOpenDialog({
      title: "Import materials",
      properties: ["openFile", "multiSelections"],
      filters: [
        { name: "Study files", extensions: ["pdf", "png", "jpg", "jpeg", "md", "txt", "csv", "json"] },
        { name: "All files", extensions: ["*"] }
      ]
    });
    if (result.canceled) return [];
    const workspace = getWorkspace();
    const linkedType = payload.linkedType ?? payload.linked_type;
    const linkedId = payload.linkedId ?? payload.linked_id;
    const baseSortOrder = nextLinkedMaterialSortOrder(linkedType, linkedId);
    return result.filePaths.map(
      (filePath, index) => importMaterialFile(filePath, workspace.path, linkedType, linkedId, baseSortOrder === void 0 ? void 0 : baseSortOrder + index)
    );
  });
  ipcMain2.handle(
    IPC_CHANNELS.materials.attachClipboardImage,
    async (_evt, payload) => {
      let buffer;
      if (payload.dataUrl) {
        const [, base64] = payload.dataUrl.split(",");
        buffer = Buffer.from(base64, "base64");
      } else {
        const image = import_electron.clipboard.readImage();
        if (image.isEmpty()) throw new Error("No screenshot image found on clipboard");
        buffer = image.toPNG();
      }
      const hash = import_crypto2.default.createHash("sha256").update(buffer).digest("hex");
      const workspace = getWorkspace();
      const storedPath = import_path2.default.join("materials", "screenshots", `${hash}.png`);
      const fullPath = import_path2.default.join(workspace.path, storedPath);
      import_fs2.default.mkdirSync(import_path2.default.dirname(fullPath), { recursive: true });
      import_fs2.default.writeFileSync(fullPath, buffer);
      return createEntity("resource_attachments", {
        original_filename: `${hash}.png`,
        stored_path: storedPath,
        file_path: storedPath,
        mime_type: "image/png",
        hash,
        size_bytes: buffer.length,
        linked_entity_type: payload.linkedType,
        linked_entity_id: payload.linkedId,
        sort_order: nextLinkedMaterialSortOrder(payload.linkedType, payload.linkedId),
        title: "Clipboard screenshot"
      });
    }
  );
  ipcMain2.handle(IPC_CHANNELS.materials.readAttachmentDataUrl, async (_evt, payload) => {
    return readStoredFileDataUrl(payload.id);
  });
  ipcMain2.handle(IPC_CHANNELS.materials.readDataUrl, async (_evt, payload) => {
    return readStoredFileDataUrl(payload.id);
  });
  ipcMain2.handle(IPC_CHANNELS.materials.openPath, async (_evt, payload) => {
    const { fullPath } = resolveStoredFile(payload.id);
    const result = await import_electron.shell.openPath(fullPath);
    return { ok: result === "", error: result || void 0 };
  });
  ipcMain2.handle(
    IPC_CHANNELS.materials.link,
    async (_evt, payload) => createEntity("material_links", {
      material_id: payload.material_id,
      linked_type: payload.linked_type,
      linked_id: payload.linked_id,
      title: `${payload.linked_type}:${payload.linked_id}`
    })
  );
  ipcMain2.handle(IPC_CHANNELS.analytics.dashboard, async () => dashboardSummary());
  ipcMain2.handle(IPC_CHANNELS.analytics.progress, async () => simplifiedAnalytics());
  ipcMain2.handle(IPC_CHANNELS.examSim.launch, async (_evt, payload) => examSimLaunch(payload));
  ipcMain2.handle(
    IPC_CHANNELS.examSim.updateQuestion,
    async (_evt, payload) => examSimUpdateQuestion(payload.simId ?? payload.sim_id ?? payload.sim, payload.patch ?? payload)
  );
  ipcMain2.handle(IPC_CHANNELS.examSim.complete, async (_evt, payload) => examSimComplete(payload.simId ?? payload.sim_id ?? payload.id, payload.patch ?? payload));
  ipcMain2.handle(IPC_CHANNELS.examSim.score, async (_evt, payload) => examSimScore(payload.simId ?? payload.sim_id ?? payload.id, payload.marks ?? payload));
  ipcMain2.handle(IPC_CHANNELS.examSim.generateRepairPack, async () => {
    return { ok: true, created: 0 };
  });
  ipcMain2.handle(IPC_CHANNELS.examSim.history, async (_evt, payload) => examSimHistory(payload?.limit ?? 50));
  ipcMain2.handle(IPC_CHANNELS.examSim.resume, async (_evt, payload) => examSimResume(payload.simId ?? payload.sim_id ?? payload.id));
  ipcMain2.handle(
    IPC_CHANNELS.backup.createSnapshot,
    async (_evt, payload) => createSnapshot(payload?.reason ?? "manual")
  );
  ipcMain2.handle(IPC_CHANNELS.backup.exportFull, async () => exportFull());
  ipcMain2.handle(
    IPC_CHANNELS.backup.importFull,
    async (_evt, payload) => importFull(payload.jsonText)
  );
  ipcMain2.handle(IPC_CHANNELS.sync.status, async () => syncStatus());
  ipcMain2.handle(
    IPC_CHANNELS.sync.configureRemote,
    async (_evt, payload) => configureRemote(payload.remote)
  );
  ipcMain2.handle(IPC_CHANNELS.sync.run, async () => runSync());
  ipcMain2.handle(IPC_CHANNELS.sync.replayEvents, async () => replayEvents());
  ipcMain2.handle(IPC_CHANNELS.tools.copyToClipboard, async (_evt, payload) => {
    try {
      import_electron.clipboard.writeText(payload?.text ?? "");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });
  ipcMain2.handle(IPC_CHANNELS.settings.list, async () => ({
    workspace: getWorkspace(),
    sync: syncStatus()
  }));
  ipcMain2.handle(
    IPC_CHANNELS.settings.set,
    async (_evt, payload) => createEntity("sync_events", {
      event_type: "setting_set",
      status: "ok",
      title: `Setting ${payload.key}`,
      details_json: JSON.stringify(payload)
    })
  );
  ipcMain2.handle(IPC_CHANNELS.focus.logEvent, async (_evt, payload) => logFocusEvent(payload));
  ipcMain2.handle(
    IPC_CHANNELS.focus.emergencyUnlock,
    async (_evt, payload) => emergencyUnlock(payload)
  );
}
function readStoredFileDataUrl(id2) {
  const { attachment, fullPath } = resolveStoredFile(id2);
  const buffer = import_fs2.default.readFileSync(fullPath);
  const mime = String(attachment.mime_type ?? mimeType(import_path2.default.extname(fullPath).toLowerCase()));
  return {
    dataUrl: `data:${mime};base64,${buffer.toString("base64")}`,
    mimeType: mime,
    filename: String(attachment.original_filename ?? attachment.title ?? import_path2.default.basename(fullPath)),
    filePath: fullPath
  };
}
function resolveStoredFile(id2) {
  const attachment = getEntity("resource_attachments", id2) ?? getEntity("materials", id2);
  if (!attachment) throw new Error(`Missing material ${id2}`);
  const storedPath = String(attachment.stored_path ?? attachment.file_path ?? "");
  if (!storedPath) throw new Error(`Material ${id2} has no local file path`);
  const workspacePath = getWorkspace().path;
  const workspaceRoot = import_path2.default.resolve(workspacePath);
  const fullPath = import_path2.default.isAbsolute(storedPath) ? import_path2.default.resolve(storedPath) : import_path2.default.resolve(workspacePath, storedPath);
  if (!import_path2.default.isAbsolute(storedPath) && !fullPath.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error("Material path escaped workspace");
  }
  return { attachment, fullPath };
}
function deleteStoredFileForEntity(id2) {
  const { attachment, fullPath } = resolveStoredFile(id2);
  const workspaceRoot = import_path2.default.resolve(getWorkspace().path);
  const resolved = import_path2.default.resolve(fullPath);
  if (!resolved.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error("Refusing to delete a file outside the workspace");
  }
  const storedPath = String(attachment.stored_path ?? attachment.file_path ?? "");
  const sharedReference = [...listMaterialsForContext({}), ...listEntities("resource_attachments", { includeArchived: true })].some((record) => {
    if (record.id === id2 || record.archived_at) return false;
    return String(record.stored_path ?? record.file_path ?? "") === storedPath;
  });
  if (sharedReference) return { fileDeleted: false, filePath: resolved, fileKeptReason: "shared-reference" };
  if (!import_fs2.default.existsSync(resolved)) return { fileDeleted: false, filePath: resolved };
  if (!import_fs2.default.statSync(resolved).isFile()) throw new Error("Refusing to delete a non-file path");
  import_fs2.default.rmSync(resolved, { force: true });
  return { fileDeleted: true, filePath: resolved };
}
function resolveStoredImportCsv(batchId) {
  const batch = getEntity("import_batches", batchId);
  if (!batch) throw new Error(`Missing import batch ${batchId}`);
  const storedPath = String(batch.stored_csv_path ?? "");
  if (!storedPath) throw new Error("This import batch has no stored CSV copy");
  const workspaceRoot = import_path2.default.resolve(getWorkspace().path);
  const fullPath = import_path2.default.resolve(workspaceRoot, storedPath);
  if (!fullPath.toLowerCase().startsWith(workspaceRoot.toLowerCase())) {
    throw new Error("Import CSV path escaped workspace");
  }
  return { batch, fullPath };
}
function attachAttemptScreenshot(payload) {
  let buffer;
  if (payload.dataUrl) {
    const [, base64] = String(payload.dataUrl).split(",");
    buffer = Buffer.from(base64, "base64");
  } else {
    const image = import_electron.clipboard.readImage();
    if (image.isEmpty()) throw new Error("No screenshot image found on clipboard");
    buffer = image.toPNG();
  }
  const hash = import_crypto2.default.createHash("sha256").update(buffer).digest("hex");
  const workspace = getWorkspace();
  const storedPath = import_path2.default.join("materials", "screenshots", `${hash}.png`);
  const fullPath = import_path2.default.join(workspace.path, storedPath);
  import_fs2.default.mkdirSync(import_path2.default.dirname(fullPath), { recursive: true });
  import_fs2.default.writeFileSync(fullPath, buffer);
  const attachment = createEntity("resource_attachments", {
    original_filename: `${hash}.png`,
    stored_path: storedPath,
    file_path: storedPath,
    mime_type: "image/png",
    hash,
    size_bytes: buffer.length,
    linked_entity_type: "attempt",
    linked_entity_id: payload.attempt_id,
    title: "Attempt screenshot"
  });
  return createEntity("attempt_attachments", {
    attempt_id: payload.attempt_id,
    question_id: payload.question_id,
    file_path: storedPath,
    file_type: "image",
    attachment_id: attachment.id,
    title: "Attempt screenshot"
  });
}
function nextLinkedMaterialSortOrder(linkedType, linkedId) {
  if (!linkedType || !linkedId) return void 0;
  const materials = listMaterialsForContext({ linked_type: linkedType, linked_id: linkedId });
  return materials.length;
}
function importMaterialFile(filePath, workspacePath, linkedType, linkedId, sortOrder) {
  const buffer = import_fs2.default.readFileSync(filePath);
  const hash = import_crypto2.default.createHash("sha256").update(buffer).digest("hex");
  const ext = import_path2.default.extname(filePath).toLowerCase();
  const bucket = ext === ".pdf" ? "papers" : [".png", ".jpg", ".jpeg"].includes(ext) ? "screenshots" : "ai_outputs";
  const storedPath = import_path2.default.join("materials", bucket, `${hash}${ext}`);
  const targetPath = import_path2.default.join(workspacePath, storedPath);
  import_fs2.default.mkdirSync(import_path2.default.dirname(targetPath), { recursive: true });
  if (!import_fs2.default.existsSync(targetPath)) import_fs2.default.copyFileSync(filePath, targetPath);
  return createEntity("resource_attachments", {
    original_filename: import_path2.default.basename(filePath),
    stored_path: storedPath,
    file_path: storedPath,
    mime_type: mimeType(ext),
    hash,
    size_bytes: buffer.length,
    linked_entity_type: linkedType ?? null,
    linked_entity_id: linkedId ?? null,
    sort_order: sortOrder,
    title: import_path2.default.basename(filePath)
  });
}
function mimeType(ext) {
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".md") return "text/markdown";
  if (ext === ".txt") return "text/plain";
  if (ext === ".csv") return "text/csv";
  if (ext === ".json") return "application/json";
  return "application/octet-stream";
}
function broadcastFocusEvent(win, eventType) {
  win.webContents.send("focus-event", eventType);
}

// src/main/main.ts
var isDev = !import_electron2.app.isPackaged;
function createWindow() {
  const appRoot = import_electron2.app.getAppPath();
  const preloadPath = isDev ? import_path3.default.join(__dirname, "preload.js") : import_path3.default.join(appRoot, "dist-electron", "preload.js");
  const rendererPath = import_path3.default.join(appRoot, "dist", "renderer", "index.html");
  const win = new import_electron2.BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: "#08090c",
    titleBarStyle: "hiddenInset",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  win.on("blur", () => broadcastFocusEvent(win, "blur"));
  win.on("focus", () => broadcastFocusEvent(win, "focus"));
  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL ?? "http://127.0.0.1:5173");
  } else {
    win.loadFile(rendererPath);
  }
  return win;
}
import_electron2.app.whenReady().then(async () => {
  await initDatabase(import_electron2.app.getPath("userData"), import_electron2.app.getPath("home"));
  registerIpcHandlers(import_electron2.ipcMain);
  createWindow();
  import_electron2.app.on("activate", () => {
    if (import_electron2.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
import_electron2.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") import_electron2.app.quit();
});
