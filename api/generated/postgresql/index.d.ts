
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model ProfileClickCounter
 * 
 */
export type ProfileClickCounter = $Result.DefaultSelection<Prisma.$ProfileClickCounterPayload>
/**
 * Model ProtectedUser
 * 
 */
export type ProtectedUser = $Result.DefaultSelection<Prisma.$ProtectedUserPayload>
/**
 * Model ProtectedUserSession
 * 
 */
export type ProtectedUserSession = $Result.DefaultSelection<Prisma.$ProtectedUserSessionPayload>

/**
 * ##  Prisma Client ʲˢ
 * 
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more ProfileClickCounters
 * const profileClickCounters = await prisma.profileClickCounter.findMany()
 * ```
 *
 * 
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   * 
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more ProfileClickCounters
   * const profileClickCounters = await prisma.profileClickCounter.findMany()
   * ```
   *
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): void;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Add a middleware
   * @deprecated since 4.16.0. For new code, prefer client extensions instead.
   * @see https://pris.ly/d/extensions
   */
  $use(cb: Prisma.Middleware): void

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb, ExtArgs>

      /**
   * `prisma.profileClickCounter`: Exposes CRUD operations for the **ProfileClickCounter** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ProfileClickCounters
    * const profileClickCounters = await prisma.profileClickCounter.findMany()
    * ```
    */
  get profileClickCounter(): Prisma.ProfileClickCounterDelegate<ExtArgs>;

  /**
   * `prisma.protectedUser`: Exposes CRUD operations for the **ProtectedUser** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ProtectedUsers
    * const protectedUsers = await prisma.protectedUser.findMany()
    * ```
    */
  get protectedUser(): Prisma.ProtectedUserDelegate<ExtArgs>;

  /**
   * `prisma.protectedUserSession`: Exposes CRUD operations for the **ProtectedUserSession** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ProtectedUserSessions
    * const protectedUserSessions = await prisma.protectedUserSession.findMany()
    * ```
    */
  get protectedUserSession(): Prisma.ProtectedUserSessionDelegate<ExtArgs>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError
  export import NotFoundError = runtime.NotFoundError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics 
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 5.22.0
   * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion 

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? K : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    ProfileClickCounter: 'ProfileClickCounter',
    ProtectedUser: 'ProtectedUser',
    ProtectedUserSession: 'ProtectedUserSession'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb extends $Utils.Fn<{extArgs: $Extensions.InternalArgs, clientOptions: PrismaClientOptions }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], this['params']['clientOptions']>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, ClientOptions = {}> = {
    meta: {
      modelProps: "profileClickCounter" | "protectedUser" | "protectedUserSession"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      ProfileClickCounter: {
        payload: Prisma.$ProfileClickCounterPayload<ExtArgs>
        fields: Prisma.ProfileClickCounterFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProfileClickCounterFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProfileClickCounterFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          findFirst: {
            args: Prisma.ProfileClickCounterFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProfileClickCounterFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          findMany: {
            args: Prisma.ProfileClickCounterFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>[]
          }
          create: {
            args: Prisma.ProfileClickCounterCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          createMany: {
            args: Prisma.ProfileClickCounterCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProfileClickCounterCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>[]
          }
          delete: {
            args: Prisma.ProfileClickCounterDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          update: {
            args: Prisma.ProfileClickCounterUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          deleteMany: {
            args: Prisma.ProfileClickCounterDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProfileClickCounterUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ProfileClickCounterUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProfileClickCounterPayload>
          }
          aggregate: {
            args: Prisma.ProfileClickCounterAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProfileClickCounter>
          }
          groupBy: {
            args: Prisma.ProfileClickCounterGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProfileClickCounterGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProfileClickCounterCountArgs<ExtArgs>
            result: $Utils.Optional<ProfileClickCounterCountAggregateOutputType> | number
          }
        }
      }
      ProtectedUser: {
        payload: Prisma.$ProtectedUserPayload<ExtArgs>
        fields: Prisma.ProtectedUserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProtectedUserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProtectedUserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          findFirst: {
            args: Prisma.ProtectedUserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProtectedUserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          findMany: {
            args: Prisma.ProtectedUserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>[]
          }
          create: {
            args: Prisma.ProtectedUserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          createMany: {
            args: Prisma.ProtectedUserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProtectedUserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>[]
          }
          delete: {
            args: Prisma.ProtectedUserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          update: {
            args: Prisma.ProtectedUserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          deleteMany: {
            args: Prisma.ProtectedUserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProtectedUserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ProtectedUserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserPayload>
          }
          aggregate: {
            args: Prisma.ProtectedUserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProtectedUser>
          }
          groupBy: {
            args: Prisma.ProtectedUserGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProtectedUserGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProtectedUserCountArgs<ExtArgs>
            result: $Utils.Optional<ProtectedUserCountAggregateOutputType> | number
          }
        }
      }
      ProtectedUserSession: {
        payload: Prisma.$ProtectedUserSessionPayload<ExtArgs>
        fields: Prisma.ProtectedUserSessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProtectedUserSessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProtectedUserSessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          findFirst: {
            args: Prisma.ProtectedUserSessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProtectedUserSessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          findMany: {
            args: Prisma.ProtectedUserSessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>[]
          }
          create: {
            args: Prisma.ProtectedUserSessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          createMany: {
            args: Prisma.ProtectedUserSessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProtectedUserSessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>[]
          }
          delete: {
            args: Prisma.ProtectedUserSessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          update: {
            args: Prisma.ProtectedUserSessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          deleteMany: {
            args: Prisma.ProtectedUserSessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProtectedUserSessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.ProtectedUserSessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProtectedUserSessionPayload>
          }
          aggregate: {
            args: Prisma.ProtectedUserSessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProtectedUserSession>
          }
          groupBy: {
            args: Prisma.ProtectedUserSessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProtectedUserSessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProtectedUserSessionCountArgs<ExtArgs>
            result: $Utils.Optional<ProtectedUserSessionCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Defaults to stdout
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events
     * log: [
     *   { emit: 'stdout', level: 'query' },
     *   { emit: 'stdout', level: 'info' },
     *   { emit: 'stdout', level: 'warn' }
     *   { emit: 'stdout', level: 'error' }
     * ]
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
  }


  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type GetLogType<T extends LogLevel | LogDefinition> = T extends LogDefinition ? T['emit'] extends 'event' ? T['level'] : never : never
  export type GetEvents<T extends any> = T extends Array<LogLevel | LogDefinition> ?
    GetLogType<T[0]> | GetLogType<T[1]> | GetLogType<T[2]> | GetLogType<T[3]>
    : never

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  /**
   * These options are being passed into the middleware as "params"
   */
  export type MiddlewareParams = {
    model?: ModelName
    action: PrismaAction
    args: any
    dataPath: string[]
    runInTransaction: boolean
  }

  /**
   * The `T` type makes sure, that the `return proceed` is not forgotten in the middleware implementation
   */
  export type Middleware<T = any> = (
    params: MiddlewareParams,
    next: (params: MiddlewareParams) => $Utils.JsPromise<T>,
  ) => $Utils.JsPromise<T>

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type ProtectedUserCountOutputType
   */

  export type ProtectedUserCountOutputType = {
    sessions: number
  }

  export type ProtectedUserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sessions?: boolean | ProtectedUserCountOutputTypeCountSessionsArgs
  }

  // Custom InputTypes
  /**
   * ProtectedUserCountOutputType without action
   */
  export type ProtectedUserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserCountOutputType
     */
    select?: ProtectedUserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ProtectedUserCountOutputType without action
   */
  export type ProtectedUserCountOutputTypeCountSessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProtectedUserSessionWhereInput
  }


  /**
   * Models
   */

  /**
   * Model ProfileClickCounter
   */

  export type AggregateProfileClickCounter = {
    _count: ProfileClickCounterCountAggregateOutputType | null
    _avg: ProfileClickCounterAvgAggregateOutputType | null
    _sum: ProfileClickCounterSumAggregateOutputType | null
    _min: ProfileClickCounterMinAggregateOutputType | null
    _max: ProfileClickCounterMaxAggregateOutputType | null
  }

  export type ProfileClickCounterAvgAggregateOutputType = {
    count: number | null
  }

  export type ProfileClickCounterSumAggregateOutputType = {
    count: number | null
  }

  export type ProfileClickCounterMinAggregateOutputType = {
    id: string | null
    count: number | null
    updatedAt: Date | null
  }

  export type ProfileClickCounterMaxAggregateOutputType = {
    id: string | null
    count: number | null
    updatedAt: Date | null
  }

  export type ProfileClickCounterCountAggregateOutputType = {
    id: number
    count: number
    updatedAt: number
    _all: number
  }


  export type ProfileClickCounterAvgAggregateInputType = {
    count?: true
  }

  export type ProfileClickCounterSumAggregateInputType = {
    count?: true
  }

  export type ProfileClickCounterMinAggregateInputType = {
    id?: true
    count?: true
    updatedAt?: true
  }

  export type ProfileClickCounterMaxAggregateInputType = {
    id?: true
    count?: true
    updatedAt?: true
  }

  export type ProfileClickCounterCountAggregateInputType = {
    id?: true
    count?: true
    updatedAt?: true
    _all?: true
  }

  export type ProfileClickCounterAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProfileClickCounter to aggregate.
     */
    where?: ProfileClickCounterWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProfileClickCounters to fetch.
     */
    orderBy?: ProfileClickCounterOrderByWithRelationInput | ProfileClickCounterOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProfileClickCounterWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProfileClickCounters from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProfileClickCounters.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ProfileClickCounters
    **/
    _count?: true | ProfileClickCounterCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ProfileClickCounterAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ProfileClickCounterSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProfileClickCounterMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProfileClickCounterMaxAggregateInputType
  }

  export type GetProfileClickCounterAggregateType<T extends ProfileClickCounterAggregateArgs> = {
        [P in keyof T & keyof AggregateProfileClickCounter]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProfileClickCounter[P]>
      : GetScalarType<T[P], AggregateProfileClickCounter[P]>
  }




  export type ProfileClickCounterGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProfileClickCounterWhereInput
    orderBy?: ProfileClickCounterOrderByWithAggregationInput | ProfileClickCounterOrderByWithAggregationInput[]
    by: ProfileClickCounterScalarFieldEnum[] | ProfileClickCounterScalarFieldEnum
    having?: ProfileClickCounterScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProfileClickCounterCountAggregateInputType | true
    _avg?: ProfileClickCounterAvgAggregateInputType
    _sum?: ProfileClickCounterSumAggregateInputType
    _min?: ProfileClickCounterMinAggregateInputType
    _max?: ProfileClickCounterMaxAggregateInputType
  }

  export type ProfileClickCounterGroupByOutputType = {
    id: string
    count: number
    updatedAt: Date
    _count: ProfileClickCounterCountAggregateOutputType | null
    _avg: ProfileClickCounterAvgAggregateOutputType | null
    _sum: ProfileClickCounterSumAggregateOutputType | null
    _min: ProfileClickCounterMinAggregateOutputType | null
    _max: ProfileClickCounterMaxAggregateOutputType | null
  }

  type GetProfileClickCounterGroupByPayload<T extends ProfileClickCounterGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProfileClickCounterGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProfileClickCounterGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProfileClickCounterGroupByOutputType[P]>
            : GetScalarType<T[P], ProfileClickCounterGroupByOutputType[P]>
        }
      >
    >


  export type ProfileClickCounterSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    count?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["profileClickCounter"]>

  export type ProfileClickCounterSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    count?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["profileClickCounter"]>

  export type ProfileClickCounterSelectScalar = {
    id?: boolean
    count?: boolean
    updatedAt?: boolean
  }


  export type $ProfileClickCounterPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ProfileClickCounter"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      count: number
      updatedAt: Date
    }, ExtArgs["result"]["profileClickCounter"]>
    composites: {}
  }

  type ProfileClickCounterGetPayload<S extends boolean | null | undefined | ProfileClickCounterDefaultArgs> = $Result.GetResult<Prisma.$ProfileClickCounterPayload, S>

  type ProfileClickCounterCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<ProfileClickCounterFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: ProfileClickCounterCountAggregateInputType | true
    }

  export interface ProfileClickCounterDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ProfileClickCounter'], meta: { name: 'ProfileClickCounter' } }
    /**
     * Find zero or one ProfileClickCounter that matches the filter.
     * @param {ProfileClickCounterFindUniqueArgs} args - Arguments to find a ProfileClickCounter
     * @example
     * // Get one ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProfileClickCounterFindUniqueArgs>(args: SelectSubset<T, ProfileClickCounterFindUniqueArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one ProfileClickCounter that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {ProfileClickCounterFindUniqueOrThrowArgs} args - Arguments to find a ProfileClickCounter
     * @example
     * // Get one ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProfileClickCounterFindUniqueOrThrowArgs>(args: SelectSubset<T, ProfileClickCounterFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first ProfileClickCounter that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterFindFirstArgs} args - Arguments to find a ProfileClickCounter
     * @example
     * // Get one ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProfileClickCounterFindFirstArgs>(args?: SelectSubset<T, ProfileClickCounterFindFirstArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first ProfileClickCounter that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterFindFirstOrThrowArgs} args - Arguments to find a ProfileClickCounter
     * @example
     * // Get one ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProfileClickCounterFindFirstOrThrowArgs>(args?: SelectSubset<T, ProfileClickCounterFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more ProfileClickCounters that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ProfileClickCounters
     * const profileClickCounters = await prisma.profileClickCounter.findMany()
     * 
     * // Get first 10 ProfileClickCounters
     * const profileClickCounters = await prisma.profileClickCounter.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const profileClickCounterWithIdOnly = await prisma.profileClickCounter.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ProfileClickCounterFindManyArgs>(args?: SelectSubset<T, ProfileClickCounterFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a ProfileClickCounter.
     * @param {ProfileClickCounterCreateArgs} args - Arguments to create a ProfileClickCounter.
     * @example
     * // Create one ProfileClickCounter
     * const ProfileClickCounter = await prisma.profileClickCounter.create({
     *   data: {
     *     // ... data to create a ProfileClickCounter
     *   }
     * })
     * 
     */
    create<T extends ProfileClickCounterCreateArgs>(args: SelectSubset<T, ProfileClickCounterCreateArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many ProfileClickCounters.
     * @param {ProfileClickCounterCreateManyArgs} args - Arguments to create many ProfileClickCounters.
     * @example
     * // Create many ProfileClickCounters
     * const profileClickCounter = await prisma.profileClickCounter.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProfileClickCounterCreateManyArgs>(args?: SelectSubset<T, ProfileClickCounterCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ProfileClickCounters and returns the data saved in the database.
     * @param {ProfileClickCounterCreateManyAndReturnArgs} args - Arguments to create many ProfileClickCounters.
     * @example
     * // Create many ProfileClickCounters
     * const profileClickCounter = await prisma.profileClickCounter.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ProfileClickCounters and only return the `id`
     * const profileClickCounterWithIdOnly = await prisma.profileClickCounter.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProfileClickCounterCreateManyAndReturnArgs>(args?: SelectSubset<T, ProfileClickCounterCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a ProfileClickCounter.
     * @param {ProfileClickCounterDeleteArgs} args - Arguments to delete one ProfileClickCounter.
     * @example
     * // Delete one ProfileClickCounter
     * const ProfileClickCounter = await prisma.profileClickCounter.delete({
     *   where: {
     *     // ... filter to delete one ProfileClickCounter
     *   }
     * })
     * 
     */
    delete<T extends ProfileClickCounterDeleteArgs>(args: SelectSubset<T, ProfileClickCounterDeleteArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one ProfileClickCounter.
     * @param {ProfileClickCounterUpdateArgs} args - Arguments to update one ProfileClickCounter.
     * @example
     * // Update one ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProfileClickCounterUpdateArgs>(args: SelectSubset<T, ProfileClickCounterUpdateArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more ProfileClickCounters.
     * @param {ProfileClickCounterDeleteManyArgs} args - Arguments to filter ProfileClickCounters to delete.
     * @example
     * // Delete a few ProfileClickCounters
     * const { count } = await prisma.profileClickCounter.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProfileClickCounterDeleteManyArgs>(args?: SelectSubset<T, ProfileClickCounterDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ProfileClickCounters.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ProfileClickCounters
     * const profileClickCounter = await prisma.profileClickCounter.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProfileClickCounterUpdateManyArgs>(args: SelectSubset<T, ProfileClickCounterUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ProfileClickCounter.
     * @param {ProfileClickCounterUpsertArgs} args - Arguments to update or create a ProfileClickCounter.
     * @example
     * // Update or create a ProfileClickCounter
     * const profileClickCounter = await prisma.profileClickCounter.upsert({
     *   create: {
     *     // ... data to create a ProfileClickCounter
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ProfileClickCounter we want to update
     *   }
     * })
     */
    upsert<T extends ProfileClickCounterUpsertArgs>(args: SelectSubset<T, ProfileClickCounterUpsertArgs<ExtArgs>>): Prisma__ProfileClickCounterClient<$Result.GetResult<Prisma.$ProfileClickCounterPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of ProfileClickCounters.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterCountArgs} args - Arguments to filter ProfileClickCounters to count.
     * @example
     * // Count the number of ProfileClickCounters
     * const count = await prisma.profileClickCounter.count({
     *   where: {
     *     // ... the filter for the ProfileClickCounters we want to count
     *   }
     * })
    **/
    count<T extends ProfileClickCounterCountArgs>(
      args?: Subset<T, ProfileClickCounterCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProfileClickCounterCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ProfileClickCounter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProfileClickCounterAggregateArgs>(args: Subset<T, ProfileClickCounterAggregateArgs>): Prisma.PrismaPromise<GetProfileClickCounterAggregateType<T>>

    /**
     * Group by ProfileClickCounter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProfileClickCounterGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProfileClickCounterGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProfileClickCounterGroupByArgs['orderBy'] }
        : { orderBy?: ProfileClickCounterGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProfileClickCounterGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProfileClickCounterGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ProfileClickCounter model
   */
  readonly fields: ProfileClickCounterFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ProfileClickCounter.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProfileClickCounterClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ProfileClickCounter model
   */ 
  interface ProfileClickCounterFieldRefs {
    readonly id: FieldRef<"ProfileClickCounter", 'String'>
    readonly count: FieldRef<"ProfileClickCounter", 'Int'>
    readonly updatedAt: FieldRef<"ProfileClickCounter", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ProfileClickCounter findUnique
   */
  export type ProfileClickCounterFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter, which ProfileClickCounter to fetch.
     */
    where: ProfileClickCounterWhereUniqueInput
  }

  /**
   * ProfileClickCounter findUniqueOrThrow
   */
  export type ProfileClickCounterFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter, which ProfileClickCounter to fetch.
     */
    where: ProfileClickCounterWhereUniqueInput
  }

  /**
   * ProfileClickCounter findFirst
   */
  export type ProfileClickCounterFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter, which ProfileClickCounter to fetch.
     */
    where?: ProfileClickCounterWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProfileClickCounters to fetch.
     */
    orderBy?: ProfileClickCounterOrderByWithRelationInput | ProfileClickCounterOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProfileClickCounters.
     */
    cursor?: ProfileClickCounterWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProfileClickCounters from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProfileClickCounters.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProfileClickCounters.
     */
    distinct?: ProfileClickCounterScalarFieldEnum | ProfileClickCounterScalarFieldEnum[]
  }

  /**
   * ProfileClickCounter findFirstOrThrow
   */
  export type ProfileClickCounterFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter, which ProfileClickCounter to fetch.
     */
    where?: ProfileClickCounterWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProfileClickCounters to fetch.
     */
    orderBy?: ProfileClickCounterOrderByWithRelationInput | ProfileClickCounterOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProfileClickCounters.
     */
    cursor?: ProfileClickCounterWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProfileClickCounters from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProfileClickCounters.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProfileClickCounters.
     */
    distinct?: ProfileClickCounterScalarFieldEnum | ProfileClickCounterScalarFieldEnum[]
  }

  /**
   * ProfileClickCounter findMany
   */
  export type ProfileClickCounterFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter, which ProfileClickCounters to fetch.
     */
    where?: ProfileClickCounterWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProfileClickCounters to fetch.
     */
    orderBy?: ProfileClickCounterOrderByWithRelationInput | ProfileClickCounterOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ProfileClickCounters.
     */
    cursor?: ProfileClickCounterWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProfileClickCounters from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProfileClickCounters.
     */
    skip?: number
    distinct?: ProfileClickCounterScalarFieldEnum | ProfileClickCounterScalarFieldEnum[]
  }

  /**
   * ProfileClickCounter create
   */
  export type ProfileClickCounterCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * The data needed to create a ProfileClickCounter.
     */
    data: XOR<ProfileClickCounterCreateInput, ProfileClickCounterUncheckedCreateInput>
  }

  /**
   * ProfileClickCounter createMany
   */
  export type ProfileClickCounterCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ProfileClickCounters.
     */
    data: ProfileClickCounterCreateManyInput | ProfileClickCounterCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ProfileClickCounter createManyAndReturn
   */
  export type ProfileClickCounterCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many ProfileClickCounters.
     */
    data: ProfileClickCounterCreateManyInput | ProfileClickCounterCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ProfileClickCounter update
   */
  export type ProfileClickCounterUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * The data needed to update a ProfileClickCounter.
     */
    data: XOR<ProfileClickCounterUpdateInput, ProfileClickCounterUncheckedUpdateInput>
    /**
     * Choose, which ProfileClickCounter to update.
     */
    where: ProfileClickCounterWhereUniqueInput
  }

  /**
   * ProfileClickCounter updateMany
   */
  export type ProfileClickCounterUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ProfileClickCounters.
     */
    data: XOR<ProfileClickCounterUpdateManyMutationInput, ProfileClickCounterUncheckedUpdateManyInput>
    /**
     * Filter which ProfileClickCounters to update
     */
    where?: ProfileClickCounterWhereInput
  }

  /**
   * ProfileClickCounter upsert
   */
  export type ProfileClickCounterUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * The filter to search for the ProfileClickCounter to update in case it exists.
     */
    where: ProfileClickCounterWhereUniqueInput
    /**
     * In case the ProfileClickCounter found by the `where` argument doesn't exist, create a new ProfileClickCounter with this data.
     */
    create: XOR<ProfileClickCounterCreateInput, ProfileClickCounterUncheckedCreateInput>
    /**
     * In case the ProfileClickCounter was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProfileClickCounterUpdateInput, ProfileClickCounterUncheckedUpdateInput>
  }

  /**
   * ProfileClickCounter delete
   */
  export type ProfileClickCounterDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
    /**
     * Filter which ProfileClickCounter to delete.
     */
    where: ProfileClickCounterWhereUniqueInput
  }

  /**
   * ProfileClickCounter deleteMany
   */
  export type ProfileClickCounterDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProfileClickCounters to delete
     */
    where?: ProfileClickCounterWhereInput
  }

  /**
   * ProfileClickCounter without action
   */
  export type ProfileClickCounterDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProfileClickCounter
     */
    select?: ProfileClickCounterSelect<ExtArgs> | null
  }


  /**
   * Model ProtectedUser
   */

  export type AggregateProtectedUser = {
    _count: ProtectedUserCountAggregateOutputType | null
    _min: ProtectedUserMinAggregateOutputType | null
    _max: ProtectedUserMaxAggregateOutputType | null
  }

  export type ProtectedUserMinAggregateOutputType = {
    id: string | null
    githubId: string | null
    username: string | null
    displayName: string | null
    email: string | null
    avatarUrl: string | null
    profileUrl: string | null
    createdAt: Date | null
    lastLoginAt: Date | null
  }

  export type ProtectedUserMaxAggregateOutputType = {
    id: string | null
    githubId: string | null
    username: string | null
    displayName: string | null
    email: string | null
    avatarUrl: string | null
    profileUrl: string | null
    createdAt: Date | null
    lastLoginAt: Date | null
  }

  export type ProtectedUserCountAggregateOutputType = {
    id: number
    githubId: number
    username: number
    displayName: number
    email: number
    avatarUrl: number
    profileUrl: number
    createdAt: number
    lastLoginAt: number
    _all: number
  }


  export type ProtectedUserMinAggregateInputType = {
    id?: true
    githubId?: true
    username?: true
    displayName?: true
    email?: true
    avatarUrl?: true
    profileUrl?: true
    createdAt?: true
    lastLoginAt?: true
  }

  export type ProtectedUserMaxAggregateInputType = {
    id?: true
    githubId?: true
    username?: true
    displayName?: true
    email?: true
    avatarUrl?: true
    profileUrl?: true
    createdAt?: true
    lastLoginAt?: true
  }

  export type ProtectedUserCountAggregateInputType = {
    id?: true
    githubId?: true
    username?: true
    displayName?: true
    email?: true
    avatarUrl?: true
    profileUrl?: true
    createdAt?: true
    lastLoginAt?: true
    _all?: true
  }

  export type ProtectedUserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProtectedUser to aggregate.
     */
    where?: ProtectedUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUsers to fetch.
     */
    orderBy?: ProtectedUserOrderByWithRelationInput | ProtectedUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProtectedUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ProtectedUsers
    **/
    _count?: true | ProtectedUserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProtectedUserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProtectedUserMaxAggregateInputType
  }

  export type GetProtectedUserAggregateType<T extends ProtectedUserAggregateArgs> = {
        [P in keyof T & keyof AggregateProtectedUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProtectedUser[P]>
      : GetScalarType<T[P], AggregateProtectedUser[P]>
  }




  export type ProtectedUserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProtectedUserWhereInput
    orderBy?: ProtectedUserOrderByWithAggregationInput | ProtectedUserOrderByWithAggregationInput[]
    by: ProtectedUserScalarFieldEnum[] | ProtectedUserScalarFieldEnum
    having?: ProtectedUserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProtectedUserCountAggregateInputType | true
    _min?: ProtectedUserMinAggregateInputType
    _max?: ProtectedUserMaxAggregateInputType
  }

  export type ProtectedUserGroupByOutputType = {
    id: string
    githubId: string
    username: string
    displayName: string | null
    email: string | null
    avatarUrl: string | null
    profileUrl: string
    createdAt: Date
    lastLoginAt: Date
    _count: ProtectedUserCountAggregateOutputType | null
    _min: ProtectedUserMinAggregateOutputType | null
    _max: ProtectedUserMaxAggregateOutputType | null
  }

  type GetProtectedUserGroupByPayload<T extends ProtectedUserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProtectedUserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProtectedUserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProtectedUserGroupByOutputType[P]>
            : GetScalarType<T[P], ProtectedUserGroupByOutputType[P]>
        }
      >
    >


  export type ProtectedUserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    githubId?: boolean
    username?: boolean
    displayName?: boolean
    email?: boolean
    avatarUrl?: boolean
    profileUrl?: boolean
    createdAt?: boolean
    lastLoginAt?: boolean
    sessions?: boolean | ProtectedUser$sessionsArgs<ExtArgs>
    _count?: boolean | ProtectedUserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["protectedUser"]>

  export type ProtectedUserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    githubId?: boolean
    username?: boolean
    displayName?: boolean
    email?: boolean
    avatarUrl?: boolean
    profileUrl?: boolean
    createdAt?: boolean
    lastLoginAt?: boolean
  }, ExtArgs["result"]["protectedUser"]>

  export type ProtectedUserSelectScalar = {
    id?: boolean
    githubId?: boolean
    username?: boolean
    displayName?: boolean
    email?: boolean
    avatarUrl?: boolean
    profileUrl?: boolean
    createdAt?: boolean
    lastLoginAt?: boolean
  }

  export type ProtectedUserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sessions?: boolean | ProtectedUser$sessionsArgs<ExtArgs>
    _count?: boolean | ProtectedUserCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ProtectedUserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $ProtectedUserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ProtectedUser"
    objects: {
      sessions: Prisma.$ProtectedUserSessionPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      githubId: string
      username: string
      displayName: string | null
      email: string | null
      avatarUrl: string | null
      profileUrl: string
      createdAt: Date
      lastLoginAt: Date
    }, ExtArgs["result"]["protectedUser"]>
    composites: {}
  }

  type ProtectedUserGetPayload<S extends boolean | null | undefined | ProtectedUserDefaultArgs> = $Result.GetResult<Prisma.$ProtectedUserPayload, S>

  type ProtectedUserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<ProtectedUserFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: ProtectedUserCountAggregateInputType | true
    }

  export interface ProtectedUserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ProtectedUser'], meta: { name: 'ProtectedUser' } }
    /**
     * Find zero or one ProtectedUser that matches the filter.
     * @param {ProtectedUserFindUniqueArgs} args - Arguments to find a ProtectedUser
     * @example
     * // Get one ProtectedUser
     * const protectedUser = await prisma.protectedUser.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProtectedUserFindUniqueArgs>(args: SelectSubset<T, ProtectedUserFindUniqueArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one ProtectedUser that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {ProtectedUserFindUniqueOrThrowArgs} args - Arguments to find a ProtectedUser
     * @example
     * // Get one ProtectedUser
     * const protectedUser = await prisma.protectedUser.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProtectedUserFindUniqueOrThrowArgs>(args: SelectSubset<T, ProtectedUserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first ProtectedUser that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserFindFirstArgs} args - Arguments to find a ProtectedUser
     * @example
     * // Get one ProtectedUser
     * const protectedUser = await prisma.protectedUser.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProtectedUserFindFirstArgs>(args?: SelectSubset<T, ProtectedUserFindFirstArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first ProtectedUser that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserFindFirstOrThrowArgs} args - Arguments to find a ProtectedUser
     * @example
     * // Get one ProtectedUser
     * const protectedUser = await prisma.protectedUser.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProtectedUserFindFirstOrThrowArgs>(args?: SelectSubset<T, ProtectedUserFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more ProtectedUsers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ProtectedUsers
     * const protectedUsers = await prisma.protectedUser.findMany()
     * 
     * // Get first 10 ProtectedUsers
     * const protectedUsers = await prisma.protectedUser.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const protectedUserWithIdOnly = await prisma.protectedUser.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ProtectedUserFindManyArgs>(args?: SelectSubset<T, ProtectedUserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a ProtectedUser.
     * @param {ProtectedUserCreateArgs} args - Arguments to create a ProtectedUser.
     * @example
     * // Create one ProtectedUser
     * const ProtectedUser = await prisma.protectedUser.create({
     *   data: {
     *     // ... data to create a ProtectedUser
     *   }
     * })
     * 
     */
    create<T extends ProtectedUserCreateArgs>(args: SelectSubset<T, ProtectedUserCreateArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many ProtectedUsers.
     * @param {ProtectedUserCreateManyArgs} args - Arguments to create many ProtectedUsers.
     * @example
     * // Create many ProtectedUsers
     * const protectedUser = await prisma.protectedUser.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProtectedUserCreateManyArgs>(args?: SelectSubset<T, ProtectedUserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ProtectedUsers and returns the data saved in the database.
     * @param {ProtectedUserCreateManyAndReturnArgs} args - Arguments to create many ProtectedUsers.
     * @example
     * // Create many ProtectedUsers
     * const protectedUser = await prisma.protectedUser.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ProtectedUsers and only return the `id`
     * const protectedUserWithIdOnly = await prisma.protectedUser.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProtectedUserCreateManyAndReturnArgs>(args?: SelectSubset<T, ProtectedUserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a ProtectedUser.
     * @param {ProtectedUserDeleteArgs} args - Arguments to delete one ProtectedUser.
     * @example
     * // Delete one ProtectedUser
     * const ProtectedUser = await prisma.protectedUser.delete({
     *   where: {
     *     // ... filter to delete one ProtectedUser
     *   }
     * })
     * 
     */
    delete<T extends ProtectedUserDeleteArgs>(args: SelectSubset<T, ProtectedUserDeleteArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one ProtectedUser.
     * @param {ProtectedUserUpdateArgs} args - Arguments to update one ProtectedUser.
     * @example
     * // Update one ProtectedUser
     * const protectedUser = await prisma.protectedUser.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProtectedUserUpdateArgs>(args: SelectSubset<T, ProtectedUserUpdateArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more ProtectedUsers.
     * @param {ProtectedUserDeleteManyArgs} args - Arguments to filter ProtectedUsers to delete.
     * @example
     * // Delete a few ProtectedUsers
     * const { count } = await prisma.protectedUser.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProtectedUserDeleteManyArgs>(args?: SelectSubset<T, ProtectedUserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ProtectedUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ProtectedUsers
     * const protectedUser = await prisma.protectedUser.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProtectedUserUpdateManyArgs>(args: SelectSubset<T, ProtectedUserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ProtectedUser.
     * @param {ProtectedUserUpsertArgs} args - Arguments to update or create a ProtectedUser.
     * @example
     * // Update or create a ProtectedUser
     * const protectedUser = await prisma.protectedUser.upsert({
     *   create: {
     *     // ... data to create a ProtectedUser
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ProtectedUser we want to update
     *   }
     * })
     */
    upsert<T extends ProtectedUserUpsertArgs>(args: SelectSubset<T, ProtectedUserUpsertArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of ProtectedUsers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserCountArgs} args - Arguments to filter ProtectedUsers to count.
     * @example
     * // Count the number of ProtectedUsers
     * const count = await prisma.protectedUser.count({
     *   where: {
     *     // ... the filter for the ProtectedUsers we want to count
     *   }
     * })
    **/
    count<T extends ProtectedUserCountArgs>(
      args?: Subset<T, ProtectedUserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProtectedUserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ProtectedUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProtectedUserAggregateArgs>(args: Subset<T, ProtectedUserAggregateArgs>): Prisma.PrismaPromise<GetProtectedUserAggregateType<T>>

    /**
     * Group by ProtectedUser.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProtectedUserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProtectedUserGroupByArgs['orderBy'] }
        : { orderBy?: ProtectedUserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProtectedUserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProtectedUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ProtectedUser model
   */
  readonly fields: ProtectedUserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ProtectedUser.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProtectedUserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    sessions<T extends ProtectedUser$sessionsArgs<ExtArgs> = {}>(args?: Subset<T, ProtectedUser$sessionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ProtectedUser model
   */ 
  interface ProtectedUserFieldRefs {
    readonly id: FieldRef<"ProtectedUser", 'String'>
    readonly githubId: FieldRef<"ProtectedUser", 'String'>
    readonly username: FieldRef<"ProtectedUser", 'String'>
    readonly displayName: FieldRef<"ProtectedUser", 'String'>
    readonly email: FieldRef<"ProtectedUser", 'String'>
    readonly avatarUrl: FieldRef<"ProtectedUser", 'String'>
    readonly profileUrl: FieldRef<"ProtectedUser", 'String'>
    readonly createdAt: FieldRef<"ProtectedUser", 'DateTime'>
    readonly lastLoginAt: FieldRef<"ProtectedUser", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ProtectedUser findUnique
   */
  export type ProtectedUserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUser to fetch.
     */
    where: ProtectedUserWhereUniqueInput
  }

  /**
   * ProtectedUser findUniqueOrThrow
   */
  export type ProtectedUserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUser to fetch.
     */
    where: ProtectedUserWhereUniqueInput
  }

  /**
   * ProtectedUser findFirst
   */
  export type ProtectedUserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUser to fetch.
     */
    where?: ProtectedUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUsers to fetch.
     */
    orderBy?: ProtectedUserOrderByWithRelationInput | ProtectedUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProtectedUsers.
     */
    cursor?: ProtectedUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProtectedUsers.
     */
    distinct?: ProtectedUserScalarFieldEnum | ProtectedUserScalarFieldEnum[]
  }

  /**
   * ProtectedUser findFirstOrThrow
   */
  export type ProtectedUserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUser to fetch.
     */
    where?: ProtectedUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUsers to fetch.
     */
    orderBy?: ProtectedUserOrderByWithRelationInput | ProtectedUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProtectedUsers.
     */
    cursor?: ProtectedUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUsers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProtectedUsers.
     */
    distinct?: ProtectedUserScalarFieldEnum | ProtectedUserScalarFieldEnum[]
  }

  /**
   * ProtectedUser findMany
   */
  export type ProtectedUserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUsers to fetch.
     */
    where?: ProtectedUserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUsers to fetch.
     */
    orderBy?: ProtectedUserOrderByWithRelationInput | ProtectedUserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ProtectedUsers.
     */
    cursor?: ProtectedUserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUsers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUsers.
     */
    skip?: number
    distinct?: ProtectedUserScalarFieldEnum | ProtectedUserScalarFieldEnum[]
  }

  /**
   * ProtectedUser create
   */
  export type ProtectedUserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * The data needed to create a ProtectedUser.
     */
    data: XOR<ProtectedUserCreateInput, ProtectedUserUncheckedCreateInput>
  }

  /**
   * ProtectedUser createMany
   */
  export type ProtectedUserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ProtectedUsers.
     */
    data: ProtectedUserCreateManyInput | ProtectedUserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ProtectedUser createManyAndReturn
   */
  export type ProtectedUserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many ProtectedUsers.
     */
    data: ProtectedUserCreateManyInput | ProtectedUserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ProtectedUser update
   */
  export type ProtectedUserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * The data needed to update a ProtectedUser.
     */
    data: XOR<ProtectedUserUpdateInput, ProtectedUserUncheckedUpdateInput>
    /**
     * Choose, which ProtectedUser to update.
     */
    where: ProtectedUserWhereUniqueInput
  }

  /**
   * ProtectedUser updateMany
   */
  export type ProtectedUserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ProtectedUsers.
     */
    data: XOR<ProtectedUserUpdateManyMutationInput, ProtectedUserUncheckedUpdateManyInput>
    /**
     * Filter which ProtectedUsers to update
     */
    where?: ProtectedUserWhereInput
  }

  /**
   * ProtectedUser upsert
   */
  export type ProtectedUserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * The filter to search for the ProtectedUser to update in case it exists.
     */
    where: ProtectedUserWhereUniqueInput
    /**
     * In case the ProtectedUser found by the `where` argument doesn't exist, create a new ProtectedUser with this data.
     */
    create: XOR<ProtectedUserCreateInput, ProtectedUserUncheckedCreateInput>
    /**
     * In case the ProtectedUser was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProtectedUserUpdateInput, ProtectedUserUncheckedUpdateInput>
  }

  /**
   * ProtectedUser delete
   */
  export type ProtectedUserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
    /**
     * Filter which ProtectedUser to delete.
     */
    where: ProtectedUserWhereUniqueInput
  }

  /**
   * ProtectedUser deleteMany
   */
  export type ProtectedUserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProtectedUsers to delete
     */
    where?: ProtectedUserWhereInput
  }

  /**
   * ProtectedUser.sessions
   */
  export type ProtectedUser$sessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    where?: ProtectedUserSessionWhereInput
    orderBy?: ProtectedUserSessionOrderByWithRelationInput | ProtectedUserSessionOrderByWithRelationInput[]
    cursor?: ProtectedUserSessionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ProtectedUserSessionScalarFieldEnum | ProtectedUserSessionScalarFieldEnum[]
  }

  /**
   * ProtectedUser without action
   */
  export type ProtectedUserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUser
     */
    select?: ProtectedUserSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserInclude<ExtArgs> | null
  }


  /**
   * Model ProtectedUserSession
   */

  export type AggregateProtectedUserSession = {
    _count: ProtectedUserSessionCountAggregateOutputType | null
    _min: ProtectedUserSessionMinAggregateOutputType | null
    _max: ProtectedUserSessionMaxAggregateOutputType | null
  }

  export type ProtectedUserSessionMinAggregateOutputType = {
    id: string | null
    userId: string | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type ProtectedUserSessionMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    tokenHash: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type ProtectedUserSessionCountAggregateOutputType = {
    id: number
    userId: number
    tokenHash: number
    expiresAt: number
    createdAt: number
    _all: number
  }


  export type ProtectedUserSessionMinAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type ProtectedUserSessionMaxAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
  }

  export type ProtectedUserSessionCountAggregateInputType = {
    id?: true
    userId?: true
    tokenHash?: true
    expiresAt?: true
    createdAt?: true
    _all?: true
  }

  export type ProtectedUserSessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProtectedUserSession to aggregate.
     */
    where?: ProtectedUserSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUserSessions to fetch.
     */
    orderBy?: ProtectedUserSessionOrderByWithRelationInput | ProtectedUserSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProtectedUserSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUserSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUserSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ProtectedUserSessions
    **/
    _count?: true | ProtectedUserSessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProtectedUserSessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProtectedUserSessionMaxAggregateInputType
  }

  export type GetProtectedUserSessionAggregateType<T extends ProtectedUserSessionAggregateArgs> = {
        [P in keyof T & keyof AggregateProtectedUserSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProtectedUserSession[P]>
      : GetScalarType<T[P], AggregateProtectedUserSession[P]>
  }




  export type ProtectedUserSessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProtectedUserSessionWhereInput
    orderBy?: ProtectedUserSessionOrderByWithAggregationInput | ProtectedUserSessionOrderByWithAggregationInput[]
    by: ProtectedUserSessionScalarFieldEnum[] | ProtectedUserSessionScalarFieldEnum
    having?: ProtectedUserSessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProtectedUserSessionCountAggregateInputType | true
    _min?: ProtectedUserSessionMinAggregateInputType
    _max?: ProtectedUserSessionMaxAggregateInputType
  }

  export type ProtectedUserSessionGroupByOutputType = {
    id: string
    userId: string
    tokenHash: string
    expiresAt: Date
    createdAt: Date
    _count: ProtectedUserSessionCountAggregateOutputType | null
    _min: ProtectedUserSessionMinAggregateOutputType | null
    _max: ProtectedUserSessionMaxAggregateOutputType | null
  }

  type GetProtectedUserSessionGroupByPayload<T extends ProtectedUserSessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProtectedUserSessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProtectedUserSessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProtectedUserSessionGroupByOutputType[P]>
            : GetScalarType<T[P], ProtectedUserSessionGroupByOutputType[P]>
        }
      >
    >


  export type ProtectedUserSessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | ProtectedUserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["protectedUserSession"]>

  export type ProtectedUserSessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | ProtectedUserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["protectedUserSession"]>

  export type ProtectedUserSessionSelectScalar = {
    id?: boolean
    userId?: boolean
    tokenHash?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }

  export type ProtectedUserSessionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | ProtectedUserDefaultArgs<ExtArgs>
  }
  export type ProtectedUserSessionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | ProtectedUserDefaultArgs<ExtArgs>
  }

  export type $ProtectedUserSessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ProtectedUserSession"
    objects: {
      user: Prisma.$ProtectedUserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      tokenHash: string
      expiresAt: Date
      createdAt: Date
    }, ExtArgs["result"]["protectedUserSession"]>
    composites: {}
  }

  type ProtectedUserSessionGetPayload<S extends boolean | null | undefined | ProtectedUserSessionDefaultArgs> = $Result.GetResult<Prisma.$ProtectedUserSessionPayload, S>

  type ProtectedUserSessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<ProtectedUserSessionFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: ProtectedUserSessionCountAggregateInputType | true
    }

  export interface ProtectedUserSessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ProtectedUserSession'], meta: { name: 'ProtectedUserSession' } }
    /**
     * Find zero or one ProtectedUserSession that matches the filter.
     * @param {ProtectedUserSessionFindUniqueArgs} args - Arguments to find a ProtectedUserSession
     * @example
     * // Get one ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProtectedUserSessionFindUniqueArgs>(args: SelectSubset<T, ProtectedUserSessionFindUniqueArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one ProtectedUserSession that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {ProtectedUserSessionFindUniqueOrThrowArgs} args - Arguments to find a ProtectedUserSession
     * @example
     * // Get one ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProtectedUserSessionFindUniqueOrThrowArgs>(args: SelectSubset<T, ProtectedUserSessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first ProtectedUserSession that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionFindFirstArgs} args - Arguments to find a ProtectedUserSession
     * @example
     * // Get one ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProtectedUserSessionFindFirstArgs>(args?: SelectSubset<T, ProtectedUserSessionFindFirstArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first ProtectedUserSession that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionFindFirstOrThrowArgs} args - Arguments to find a ProtectedUserSession
     * @example
     * // Get one ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProtectedUserSessionFindFirstOrThrowArgs>(args?: SelectSubset<T, ProtectedUserSessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more ProtectedUserSessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ProtectedUserSessions
     * const protectedUserSessions = await prisma.protectedUserSession.findMany()
     * 
     * // Get first 10 ProtectedUserSessions
     * const protectedUserSessions = await prisma.protectedUserSession.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const protectedUserSessionWithIdOnly = await prisma.protectedUserSession.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ProtectedUserSessionFindManyArgs>(args?: SelectSubset<T, ProtectedUserSessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a ProtectedUserSession.
     * @param {ProtectedUserSessionCreateArgs} args - Arguments to create a ProtectedUserSession.
     * @example
     * // Create one ProtectedUserSession
     * const ProtectedUserSession = await prisma.protectedUserSession.create({
     *   data: {
     *     // ... data to create a ProtectedUserSession
     *   }
     * })
     * 
     */
    create<T extends ProtectedUserSessionCreateArgs>(args: SelectSubset<T, ProtectedUserSessionCreateArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many ProtectedUserSessions.
     * @param {ProtectedUserSessionCreateManyArgs} args - Arguments to create many ProtectedUserSessions.
     * @example
     * // Create many ProtectedUserSessions
     * const protectedUserSession = await prisma.protectedUserSession.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProtectedUserSessionCreateManyArgs>(args?: SelectSubset<T, ProtectedUserSessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ProtectedUserSessions and returns the data saved in the database.
     * @param {ProtectedUserSessionCreateManyAndReturnArgs} args - Arguments to create many ProtectedUserSessions.
     * @example
     * // Create many ProtectedUserSessions
     * const protectedUserSession = await prisma.protectedUserSession.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ProtectedUserSessions and only return the `id`
     * const protectedUserSessionWithIdOnly = await prisma.protectedUserSession.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProtectedUserSessionCreateManyAndReturnArgs>(args?: SelectSubset<T, ProtectedUserSessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a ProtectedUserSession.
     * @param {ProtectedUserSessionDeleteArgs} args - Arguments to delete one ProtectedUserSession.
     * @example
     * // Delete one ProtectedUserSession
     * const ProtectedUserSession = await prisma.protectedUserSession.delete({
     *   where: {
     *     // ... filter to delete one ProtectedUserSession
     *   }
     * })
     * 
     */
    delete<T extends ProtectedUserSessionDeleteArgs>(args: SelectSubset<T, ProtectedUserSessionDeleteArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one ProtectedUserSession.
     * @param {ProtectedUserSessionUpdateArgs} args - Arguments to update one ProtectedUserSession.
     * @example
     * // Update one ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProtectedUserSessionUpdateArgs>(args: SelectSubset<T, ProtectedUserSessionUpdateArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more ProtectedUserSessions.
     * @param {ProtectedUserSessionDeleteManyArgs} args - Arguments to filter ProtectedUserSessions to delete.
     * @example
     * // Delete a few ProtectedUserSessions
     * const { count } = await prisma.protectedUserSession.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProtectedUserSessionDeleteManyArgs>(args?: SelectSubset<T, ProtectedUserSessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ProtectedUserSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ProtectedUserSessions
     * const protectedUserSession = await prisma.protectedUserSession.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProtectedUserSessionUpdateManyArgs>(args: SelectSubset<T, ProtectedUserSessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one ProtectedUserSession.
     * @param {ProtectedUserSessionUpsertArgs} args - Arguments to update or create a ProtectedUserSession.
     * @example
     * // Update or create a ProtectedUserSession
     * const protectedUserSession = await prisma.protectedUserSession.upsert({
     *   create: {
     *     // ... data to create a ProtectedUserSession
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ProtectedUserSession we want to update
     *   }
     * })
     */
    upsert<T extends ProtectedUserSessionUpsertArgs>(args: SelectSubset<T, ProtectedUserSessionUpsertArgs<ExtArgs>>): Prisma__ProtectedUserSessionClient<$Result.GetResult<Prisma.$ProtectedUserSessionPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of ProtectedUserSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionCountArgs} args - Arguments to filter ProtectedUserSessions to count.
     * @example
     * // Count the number of ProtectedUserSessions
     * const count = await prisma.protectedUserSession.count({
     *   where: {
     *     // ... the filter for the ProtectedUserSessions we want to count
     *   }
     * })
    **/
    count<T extends ProtectedUserSessionCountArgs>(
      args?: Subset<T, ProtectedUserSessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProtectedUserSessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ProtectedUserSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProtectedUserSessionAggregateArgs>(args: Subset<T, ProtectedUserSessionAggregateArgs>): Prisma.PrismaPromise<GetProtectedUserSessionAggregateType<T>>

    /**
     * Group by ProtectedUserSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProtectedUserSessionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProtectedUserSessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProtectedUserSessionGroupByArgs['orderBy'] }
        : { orderBy?: ProtectedUserSessionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProtectedUserSessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProtectedUserSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ProtectedUserSession model
   */
  readonly fields: ProtectedUserSessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ProtectedUserSession.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProtectedUserSessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends ProtectedUserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ProtectedUserDefaultArgs<ExtArgs>>): Prisma__ProtectedUserClient<$Result.GetResult<Prisma.$ProtectedUserPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ProtectedUserSession model
   */ 
  interface ProtectedUserSessionFieldRefs {
    readonly id: FieldRef<"ProtectedUserSession", 'String'>
    readonly userId: FieldRef<"ProtectedUserSession", 'String'>
    readonly tokenHash: FieldRef<"ProtectedUserSession", 'String'>
    readonly expiresAt: FieldRef<"ProtectedUserSession", 'DateTime'>
    readonly createdAt: FieldRef<"ProtectedUserSession", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ProtectedUserSession findUnique
   */
  export type ProtectedUserSessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUserSession to fetch.
     */
    where: ProtectedUserSessionWhereUniqueInput
  }

  /**
   * ProtectedUserSession findUniqueOrThrow
   */
  export type ProtectedUserSessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUserSession to fetch.
     */
    where: ProtectedUserSessionWhereUniqueInput
  }

  /**
   * ProtectedUserSession findFirst
   */
  export type ProtectedUserSessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUserSession to fetch.
     */
    where?: ProtectedUserSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUserSessions to fetch.
     */
    orderBy?: ProtectedUserSessionOrderByWithRelationInput | ProtectedUserSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProtectedUserSessions.
     */
    cursor?: ProtectedUserSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUserSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUserSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProtectedUserSessions.
     */
    distinct?: ProtectedUserSessionScalarFieldEnum | ProtectedUserSessionScalarFieldEnum[]
  }

  /**
   * ProtectedUserSession findFirstOrThrow
   */
  export type ProtectedUserSessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUserSession to fetch.
     */
    where?: ProtectedUserSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUserSessions to fetch.
     */
    orderBy?: ProtectedUserSessionOrderByWithRelationInput | ProtectedUserSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ProtectedUserSessions.
     */
    cursor?: ProtectedUserSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUserSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUserSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ProtectedUserSessions.
     */
    distinct?: ProtectedUserSessionScalarFieldEnum | ProtectedUserSessionScalarFieldEnum[]
  }

  /**
   * ProtectedUserSession findMany
   */
  export type ProtectedUserSessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter, which ProtectedUserSessions to fetch.
     */
    where?: ProtectedUserSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ProtectedUserSessions to fetch.
     */
    orderBy?: ProtectedUserSessionOrderByWithRelationInput | ProtectedUserSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ProtectedUserSessions.
     */
    cursor?: ProtectedUserSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ProtectedUserSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ProtectedUserSessions.
     */
    skip?: number
    distinct?: ProtectedUserSessionScalarFieldEnum | ProtectedUserSessionScalarFieldEnum[]
  }

  /**
   * ProtectedUserSession create
   */
  export type ProtectedUserSessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * The data needed to create a ProtectedUserSession.
     */
    data: XOR<ProtectedUserSessionCreateInput, ProtectedUserSessionUncheckedCreateInput>
  }

  /**
   * ProtectedUserSession createMany
   */
  export type ProtectedUserSessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ProtectedUserSessions.
     */
    data: ProtectedUserSessionCreateManyInput | ProtectedUserSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ProtectedUserSession createManyAndReturn
   */
  export type ProtectedUserSessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many ProtectedUserSessions.
     */
    data: ProtectedUserSessionCreateManyInput | ProtectedUserSessionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ProtectedUserSession update
   */
  export type ProtectedUserSessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * The data needed to update a ProtectedUserSession.
     */
    data: XOR<ProtectedUserSessionUpdateInput, ProtectedUserSessionUncheckedUpdateInput>
    /**
     * Choose, which ProtectedUserSession to update.
     */
    where: ProtectedUserSessionWhereUniqueInput
  }

  /**
   * ProtectedUserSession updateMany
   */
  export type ProtectedUserSessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ProtectedUserSessions.
     */
    data: XOR<ProtectedUserSessionUpdateManyMutationInput, ProtectedUserSessionUncheckedUpdateManyInput>
    /**
     * Filter which ProtectedUserSessions to update
     */
    where?: ProtectedUserSessionWhereInput
  }

  /**
   * ProtectedUserSession upsert
   */
  export type ProtectedUserSessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * The filter to search for the ProtectedUserSession to update in case it exists.
     */
    where: ProtectedUserSessionWhereUniqueInput
    /**
     * In case the ProtectedUserSession found by the `where` argument doesn't exist, create a new ProtectedUserSession with this data.
     */
    create: XOR<ProtectedUserSessionCreateInput, ProtectedUserSessionUncheckedCreateInput>
    /**
     * In case the ProtectedUserSession was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProtectedUserSessionUpdateInput, ProtectedUserSessionUncheckedUpdateInput>
  }

  /**
   * ProtectedUserSession delete
   */
  export type ProtectedUserSessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
    /**
     * Filter which ProtectedUserSession to delete.
     */
    where: ProtectedUserSessionWhereUniqueInput
  }

  /**
   * ProtectedUserSession deleteMany
   */
  export type ProtectedUserSessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ProtectedUserSessions to delete
     */
    where?: ProtectedUserSessionWhereInput
  }

  /**
   * ProtectedUserSession without action
   */
  export type ProtectedUserSessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ProtectedUserSession
     */
    select?: ProtectedUserSessionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProtectedUserSessionInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const ProfileClickCounterScalarFieldEnum: {
    id: 'id',
    count: 'count',
    updatedAt: 'updatedAt'
  };

  export type ProfileClickCounterScalarFieldEnum = (typeof ProfileClickCounterScalarFieldEnum)[keyof typeof ProfileClickCounterScalarFieldEnum]


  export const ProtectedUserScalarFieldEnum: {
    id: 'id',
    githubId: 'githubId',
    username: 'username',
    displayName: 'displayName',
    email: 'email',
    avatarUrl: 'avatarUrl',
    profileUrl: 'profileUrl',
    createdAt: 'createdAt',
    lastLoginAt: 'lastLoginAt'
  };

  export type ProtectedUserScalarFieldEnum = (typeof ProtectedUserScalarFieldEnum)[keyof typeof ProtectedUserScalarFieldEnum]


  export const ProtectedUserSessionScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    tokenHash: 'tokenHash',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt'
  };

  export type ProtectedUserSessionScalarFieldEnum = (typeof ProtectedUserSessionScalarFieldEnum)[keyof typeof ProtectedUserSessionScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  /**
   * Field references 
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    
  /**
   * Deep Input Types
   */


  export type ProfileClickCounterWhereInput = {
    AND?: ProfileClickCounterWhereInput | ProfileClickCounterWhereInput[]
    OR?: ProfileClickCounterWhereInput[]
    NOT?: ProfileClickCounterWhereInput | ProfileClickCounterWhereInput[]
    id?: StringFilter<"ProfileClickCounter"> | string
    count?: IntFilter<"ProfileClickCounter"> | number
    updatedAt?: DateTimeFilter<"ProfileClickCounter"> | Date | string
  }

  export type ProfileClickCounterOrderByWithRelationInput = {
    id?: SortOrder
    count?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProfileClickCounterWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ProfileClickCounterWhereInput | ProfileClickCounterWhereInput[]
    OR?: ProfileClickCounterWhereInput[]
    NOT?: ProfileClickCounterWhereInput | ProfileClickCounterWhereInput[]
    count?: IntFilter<"ProfileClickCounter"> | number
    updatedAt?: DateTimeFilter<"ProfileClickCounter"> | Date | string
  }, "id">

  export type ProfileClickCounterOrderByWithAggregationInput = {
    id?: SortOrder
    count?: SortOrder
    updatedAt?: SortOrder
    _count?: ProfileClickCounterCountOrderByAggregateInput
    _avg?: ProfileClickCounterAvgOrderByAggregateInput
    _max?: ProfileClickCounterMaxOrderByAggregateInput
    _min?: ProfileClickCounterMinOrderByAggregateInput
    _sum?: ProfileClickCounterSumOrderByAggregateInput
  }

  export type ProfileClickCounterScalarWhereWithAggregatesInput = {
    AND?: ProfileClickCounterScalarWhereWithAggregatesInput | ProfileClickCounterScalarWhereWithAggregatesInput[]
    OR?: ProfileClickCounterScalarWhereWithAggregatesInput[]
    NOT?: ProfileClickCounterScalarWhereWithAggregatesInput | ProfileClickCounterScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ProfileClickCounter"> | string
    count?: IntWithAggregatesFilter<"ProfileClickCounter"> | number
    updatedAt?: DateTimeWithAggregatesFilter<"ProfileClickCounter"> | Date | string
  }

  export type ProtectedUserWhereInput = {
    AND?: ProtectedUserWhereInput | ProtectedUserWhereInput[]
    OR?: ProtectedUserWhereInput[]
    NOT?: ProtectedUserWhereInput | ProtectedUserWhereInput[]
    id?: StringFilter<"ProtectedUser"> | string
    githubId?: StringFilter<"ProtectedUser"> | string
    username?: StringFilter<"ProtectedUser"> | string
    displayName?: StringNullableFilter<"ProtectedUser"> | string | null
    email?: StringNullableFilter<"ProtectedUser"> | string | null
    avatarUrl?: StringNullableFilter<"ProtectedUser"> | string | null
    profileUrl?: StringFilter<"ProtectedUser"> | string
    createdAt?: DateTimeFilter<"ProtectedUser"> | Date | string
    lastLoginAt?: DateTimeFilter<"ProtectedUser"> | Date | string
    sessions?: ProtectedUserSessionListRelationFilter
  }

  export type ProtectedUserOrderByWithRelationInput = {
    id?: SortOrder
    githubId?: SortOrder
    username?: SortOrder
    displayName?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    avatarUrl?: SortOrderInput | SortOrder
    profileUrl?: SortOrder
    createdAt?: SortOrder
    lastLoginAt?: SortOrder
    sessions?: ProtectedUserSessionOrderByRelationAggregateInput
  }

  export type ProtectedUserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    githubId?: string
    AND?: ProtectedUserWhereInput | ProtectedUserWhereInput[]
    OR?: ProtectedUserWhereInput[]
    NOT?: ProtectedUserWhereInput | ProtectedUserWhereInput[]
    username?: StringFilter<"ProtectedUser"> | string
    displayName?: StringNullableFilter<"ProtectedUser"> | string | null
    email?: StringNullableFilter<"ProtectedUser"> | string | null
    avatarUrl?: StringNullableFilter<"ProtectedUser"> | string | null
    profileUrl?: StringFilter<"ProtectedUser"> | string
    createdAt?: DateTimeFilter<"ProtectedUser"> | Date | string
    lastLoginAt?: DateTimeFilter<"ProtectedUser"> | Date | string
    sessions?: ProtectedUserSessionListRelationFilter
  }, "id" | "githubId">

  export type ProtectedUserOrderByWithAggregationInput = {
    id?: SortOrder
    githubId?: SortOrder
    username?: SortOrder
    displayName?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    avatarUrl?: SortOrderInput | SortOrder
    profileUrl?: SortOrder
    createdAt?: SortOrder
    lastLoginAt?: SortOrder
    _count?: ProtectedUserCountOrderByAggregateInput
    _max?: ProtectedUserMaxOrderByAggregateInput
    _min?: ProtectedUserMinOrderByAggregateInput
  }

  export type ProtectedUserScalarWhereWithAggregatesInput = {
    AND?: ProtectedUserScalarWhereWithAggregatesInput | ProtectedUserScalarWhereWithAggregatesInput[]
    OR?: ProtectedUserScalarWhereWithAggregatesInput[]
    NOT?: ProtectedUserScalarWhereWithAggregatesInput | ProtectedUserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ProtectedUser"> | string
    githubId?: StringWithAggregatesFilter<"ProtectedUser"> | string
    username?: StringWithAggregatesFilter<"ProtectedUser"> | string
    displayName?: StringNullableWithAggregatesFilter<"ProtectedUser"> | string | null
    email?: StringNullableWithAggregatesFilter<"ProtectedUser"> | string | null
    avatarUrl?: StringNullableWithAggregatesFilter<"ProtectedUser"> | string | null
    profileUrl?: StringWithAggregatesFilter<"ProtectedUser"> | string
    createdAt?: DateTimeWithAggregatesFilter<"ProtectedUser"> | Date | string
    lastLoginAt?: DateTimeWithAggregatesFilter<"ProtectedUser"> | Date | string
  }

  export type ProtectedUserSessionWhereInput = {
    AND?: ProtectedUserSessionWhereInput | ProtectedUserSessionWhereInput[]
    OR?: ProtectedUserSessionWhereInput[]
    NOT?: ProtectedUserSessionWhereInput | ProtectedUserSessionWhereInput[]
    id?: StringFilter<"ProtectedUserSession"> | string
    userId?: StringFilter<"ProtectedUserSession"> | string
    tokenHash?: StringFilter<"ProtectedUserSession"> | string
    expiresAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
    createdAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
    user?: XOR<ProtectedUserRelationFilter, ProtectedUserWhereInput>
  }

  export type ProtectedUserSessionOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    user?: ProtectedUserOrderByWithRelationInput
  }

  export type ProtectedUserSessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    tokenHash?: string
    AND?: ProtectedUserSessionWhereInput | ProtectedUserSessionWhereInput[]
    OR?: ProtectedUserSessionWhereInput[]
    NOT?: ProtectedUserSessionWhereInput | ProtectedUserSessionWhereInput[]
    userId?: StringFilter<"ProtectedUserSession"> | string
    expiresAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
    createdAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
    user?: XOR<ProtectedUserRelationFilter, ProtectedUserWhereInput>
  }, "id" | "tokenHash">

  export type ProtectedUserSessionOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    _count?: ProtectedUserSessionCountOrderByAggregateInput
    _max?: ProtectedUserSessionMaxOrderByAggregateInput
    _min?: ProtectedUserSessionMinOrderByAggregateInput
  }

  export type ProtectedUserSessionScalarWhereWithAggregatesInput = {
    AND?: ProtectedUserSessionScalarWhereWithAggregatesInput | ProtectedUserSessionScalarWhereWithAggregatesInput[]
    OR?: ProtectedUserSessionScalarWhereWithAggregatesInput[]
    NOT?: ProtectedUserSessionScalarWhereWithAggregatesInput | ProtectedUserSessionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ProtectedUserSession"> | string
    userId?: StringWithAggregatesFilter<"ProtectedUserSession"> | string
    tokenHash?: StringWithAggregatesFilter<"ProtectedUserSession"> | string
    expiresAt?: DateTimeWithAggregatesFilter<"ProtectedUserSession"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"ProtectedUserSession"> | Date | string
  }

  export type ProfileClickCounterCreateInput = {
    id: string
    count?: number
    updatedAt?: Date | string
  }

  export type ProfileClickCounterUncheckedCreateInput = {
    id: string
    count?: number
    updatedAt?: Date | string
  }

  export type ProfileClickCounterUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    count?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProfileClickCounterUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    count?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProfileClickCounterCreateManyInput = {
    id: string
    count?: number
    updatedAt?: Date | string
  }

  export type ProfileClickCounterUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    count?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProfileClickCounterUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    count?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserCreateInput = {
    id?: string
    githubId: string
    username: string
    displayName?: string | null
    email?: string | null
    avatarUrl?: string | null
    profileUrl: string
    createdAt?: Date | string
    lastLoginAt?: Date | string
    sessions?: ProtectedUserSessionCreateNestedManyWithoutUserInput
  }

  export type ProtectedUserUncheckedCreateInput = {
    id?: string
    githubId: string
    username: string
    displayName?: string | null
    email?: string | null
    avatarUrl?: string | null
    profileUrl: string
    createdAt?: Date | string
    lastLoginAt?: Date | string
    sessions?: ProtectedUserSessionUncheckedCreateNestedManyWithoutUserInput
  }

  export type ProtectedUserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
    sessions?: ProtectedUserSessionUpdateManyWithoutUserNestedInput
  }

  export type ProtectedUserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
    sessions?: ProtectedUserSessionUncheckedUpdateManyWithoutUserNestedInput
  }

  export type ProtectedUserCreateManyInput = {
    id?: string
    githubId: string
    username: string
    displayName?: string | null
    email?: string | null
    avatarUrl?: string | null
    profileUrl: string
    createdAt?: Date | string
    lastLoginAt?: Date | string
  }

  export type ProtectedUserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionCreateInput = {
    id?: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
    user: ProtectedUserCreateNestedOneWithoutSessionsInput
  }

  export type ProtectedUserSessionUncheckedCreateInput = {
    id?: string
    userId: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ProtectedUserSessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: ProtectedUserUpdateOneRequiredWithoutSessionsNestedInput
  }

  export type ProtectedUserSessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionCreateManyInput = {
    id?: string
    userId: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ProtectedUserSessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type ProfileClickCounterCountOrderByAggregateInput = {
    id?: SortOrder
    count?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProfileClickCounterAvgOrderByAggregateInput = {
    count?: SortOrder
  }

  export type ProfileClickCounterMaxOrderByAggregateInput = {
    id?: SortOrder
    count?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProfileClickCounterMinOrderByAggregateInput = {
    id?: SortOrder
    count?: SortOrder
    updatedAt?: SortOrder
  }

  export type ProfileClickCounterSumOrderByAggregateInput = {
    count?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type ProtectedUserSessionListRelationFilter = {
    every?: ProtectedUserSessionWhereInput
    some?: ProtectedUserSessionWhereInput
    none?: ProtectedUserSessionWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type ProtectedUserSessionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ProtectedUserCountOrderByAggregateInput = {
    id?: SortOrder
    githubId?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    email?: SortOrder
    avatarUrl?: SortOrder
    profileUrl?: SortOrder
    createdAt?: SortOrder
    lastLoginAt?: SortOrder
  }

  export type ProtectedUserMaxOrderByAggregateInput = {
    id?: SortOrder
    githubId?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    email?: SortOrder
    avatarUrl?: SortOrder
    profileUrl?: SortOrder
    createdAt?: SortOrder
    lastLoginAt?: SortOrder
  }

  export type ProtectedUserMinOrderByAggregateInput = {
    id?: SortOrder
    githubId?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    email?: SortOrder
    avatarUrl?: SortOrder
    profileUrl?: SortOrder
    createdAt?: SortOrder
    lastLoginAt?: SortOrder
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type ProtectedUserRelationFilter = {
    is?: ProtectedUserWhereInput
    isNot?: ProtectedUserWhereInput
  }

  export type ProtectedUserSessionCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ProtectedUserSessionMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type ProtectedUserSessionMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    tokenHash?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type ProtectedUserSessionCreateNestedManyWithoutUserInput = {
    create?: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput> | ProtectedUserSessionCreateWithoutUserInput[] | ProtectedUserSessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProtectedUserSessionCreateOrConnectWithoutUserInput | ProtectedUserSessionCreateOrConnectWithoutUserInput[]
    createMany?: ProtectedUserSessionCreateManyUserInputEnvelope
    connect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
  }

  export type ProtectedUserSessionUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput> | ProtectedUserSessionCreateWithoutUserInput[] | ProtectedUserSessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProtectedUserSessionCreateOrConnectWithoutUserInput | ProtectedUserSessionCreateOrConnectWithoutUserInput[]
    createMany?: ProtectedUserSessionCreateManyUserInputEnvelope
    connect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type ProtectedUserSessionUpdateManyWithoutUserNestedInput = {
    create?: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput> | ProtectedUserSessionCreateWithoutUserInput[] | ProtectedUserSessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProtectedUserSessionCreateOrConnectWithoutUserInput | ProtectedUserSessionCreateOrConnectWithoutUserInput[]
    upsert?: ProtectedUserSessionUpsertWithWhereUniqueWithoutUserInput | ProtectedUserSessionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ProtectedUserSessionCreateManyUserInputEnvelope
    set?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    disconnect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    delete?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    connect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    update?: ProtectedUserSessionUpdateWithWhereUniqueWithoutUserInput | ProtectedUserSessionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ProtectedUserSessionUpdateManyWithWhereWithoutUserInput | ProtectedUserSessionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ProtectedUserSessionScalarWhereInput | ProtectedUserSessionScalarWhereInput[]
  }

  export type ProtectedUserSessionUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput> | ProtectedUserSessionCreateWithoutUserInput[] | ProtectedUserSessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProtectedUserSessionCreateOrConnectWithoutUserInput | ProtectedUserSessionCreateOrConnectWithoutUserInput[]
    upsert?: ProtectedUserSessionUpsertWithWhereUniqueWithoutUserInput | ProtectedUserSessionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ProtectedUserSessionCreateManyUserInputEnvelope
    set?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    disconnect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    delete?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    connect?: ProtectedUserSessionWhereUniqueInput | ProtectedUserSessionWhereUniqueInput[]
    update?: ProtectedUserSessionUpdateWithWhereUniqueWithoutUserInput | ProtectedUserSessionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ProtectedUserSessionUpdateManyWithWhereWithoutUserInput | ProtectedUserSessionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ProtectedUserSessionScalarWhereInput | ProtectedUserSessionScalarWhereInput[]
  }

  export type ProtectedUserCreateNestedOneWithoutSessionsInput = {
    create?: XOR<ProtectedUserCreateWithoutSessionsInput, ProtectedUserUncheckedCreateWithoutSessionsInput>
    connectOrCreate?: ProtectedUserCreateOrConnectWithoutSessionsInput
    connect?: ProtectedUserWhereUniqueInput
  }

  export type ProtectedUserUpdateOneRequiredWithoutSessionsNestedInput = {
    create?: XOR<ProtectedUserCreateWithoutSessionsInput, ProtectedUserUncheckedCreateWithoutSessionsInput>
    connectOrCreate?: ProtectedUserCreateOrConnectWithoutSessionsInput
    upsert?: ProtectedUserUpsertWithoutSessionsInput
    connect?: ProtectedUserWhereUniqueInput
    update?: XOR<XOR<ProtectedUserUpdateToOneWithWhereWithoutSessionsInput, ProtectedUserUpdateWithoutSessionsInput>, ProtectedUserUncheckedUpdateWithoutSessionsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type ProtectedUserSessionCreateWithoutUserInput = {
    id?: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ProtectedUserSessionUncheckedCreateWithoutUserInput = {
    id?: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ProtectedUserSessionCreateOrConnectWithoutUserInput = {
    where: ProtectedUserSessionWhereUniqueInput
    create: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput>
  }

  export type ProtectedUserSessionCreateManyUserInputEnvelope = {
    data: ProtectedUserSessionCreateManyUserInput | ProtectedUserSessionCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ProtectedUserSessionUpsertWithWhereUniqueWithoutUserInput = {
    where: ProtectedUserSessionWhereUniqueInput
    update: XOR<ProtectedUserSessionUpdateWithoutUserInput, ProtectedUserSessionUncheckedUpdateWithoutUserInput>
    create: XOR<ProtectedUserSessionCreateWithoutUserInput, ProtectedUserSessionUncheckedCreateWithoutUserInput>
  }

  export type ProtectedUserSessionUpdateWithWhereUniqueWithoutUserInput = {
    where: ProtectedUserSessionWhereUniqueInput
    data: XOR<ProtectedUserSessionUpdateWithoutUserInput, ProtectedUserSessionUncheckedUpdateWithoutUserInput>
  }

  export type ProtectedUserSessionUpdateManyWithWhereWithoutUserInput = {
    where: ProtectedUserSessionScalarWhereInput
    data: XOR<ProtectedUserSessionUpdateManyMutationInput, ProtectedUserSessionUncheckedUpdateManyWithoutUserInput>
  }

  export type ProtectedUserSessionScalarWhereInput = {
    AND?: ProtectedUserSessionScalarWhereInput | ProtectedUserSessionScalarWhereInput[]
    OR?: ProtectedUserSessionScalarWhereInput[]
    NOT?: ProtectedUserSessionScalarWhereInput | ProtectedUserSessionScalarWhereInput[]
    id?: StringFilter<"ProtectedUserSession"> | string
    userId?: StringFilter<"ProtectedUserSession"> | string
    tokenHash?: StringFilter<"ProtectedUserSession"> | string
    expiresAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
    createdAt?: DateTimeFilter<"ProtectedUserSession"> | Date | string
  }

  export type ProtectedUserCreateWithoutSessionsInput = {
    id?: string
    githubId: string
    username: string
    displayName?: string | null
    email?: string | null
    avatarUrl?: string | null
    profileUrl: string
    createdAt?: Date | string
    lastLoginAt?: Date | string
  }

  export type ProtectedUserUncheckedCreateWithoutSessionsInput = {
    id?: string
    githubId: string
    username: string
    displayName?: string | null
    email?: string | null
    avatarUrl?: string | null
    profileUrl: string
    createdAt?: Date | string
    lastLoginAt?: Date | string
  }

  export type ProtectedUserCreateOrConnectWithoutSessionsInput = {
    where: ProtectedUserWhereUniqueInput
    create: XOR<ProtectedUserCreateWithoutSessionsInput, ProtectedUserUncheckedCreateWithoutSessionsInput>
  }

  export type ProtectedUserUpsertWithoutSessionsInput = {
    update: XOR<ProtectedUserUpdateWithoutSessionsInput, ProtectedUserUncheckedUpdateWithoutSessionsInput>
    create: XOR<ProtectedUserCreateWithoutSessionsInput, ProtectedUserUncheckedCreateWithoutSessionsInput>
    where?: ProtectedUserWhereInput
  }

  export type ProtectedUserUpdateToOneWithWhereWithoutSessionsInput = {
    where?: ProtectedUserWhereInput
    data: XOR<ProtectedUserUpdateWithoutSessionsInput, ProtectedUserUncheckedUpdateWithoutSessionsInput>
  }

  export type ProtectedUserUpdateWithoutSessionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserUncheckedUpdateWithoutSessionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    githubId?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    profileUrl?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    lastLoginAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionCreateManyUserInput = {
    id?: string
    tokenHash: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type ProtectedUserSessionUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProtectedUserSessionUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    tokenHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Aliases for legacy arg types
   */
    /**
     * @deprecated Use ProtectedUserCountOutputTypeDefaultArgs instead
     */
    export type ProtectedUserCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = ProtectedUserCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use ProfileClickCounterDefaultArgs instead
     */
    export type ProfileClickCounterArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = ProfileClickCounterDefaultArgs<ExtArgs>
    /**
     * @deprecated Use ProtectedUserDefaultArgs instead
     */
    export type ProtectedUserArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = ProtectedUserDefaultArgs<ExtArgs>
    /**
     * @deprecated Use ProtectedUserSessionDefaultArgs instead
     */
    export type ProtectedUserSessionArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = ProtectedUserSessionDefaultArgs<ExtArgs>

  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}