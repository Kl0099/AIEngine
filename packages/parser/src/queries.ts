export const queries: Record<
  string,
  string[]
> = {

  javascript: [

    // function hello() {}
    `
    (function_declaration
      name: (identifier) @function.name
    ) @function.def
    `,

    // async function hello() {}
    `
    (function_declaration
      name: (identifier) @function.name
    ) @async_function.def
    `,

    // const hello = () => {}
    `
    (lexical_declaration
      (variable_declarator
        name: (identifier) @function.name
        value: (arrow_function)
      )
    ) @function.def
    `,

    // const hello = function() {}
    `
    (lexical_declaration
      (variable_declarator
        name: (identifier) @function.name
        value: (function_expression)
      )
    ) @function.def
    `,

    // class User {}
    `
    (class_declaration
      name: (identifier) @class.name
    ) @class.def
    `,

    // class methods
    `
    (method_definition
      name: (property_identifier) @method.name
    ) @method.def
    `,

    // export default function
    `
    (export_statement
      declaration: (function_declaration
        name: (identifier) @function.name
      )
    ) @exported_function.def
    `,

    // imports
    `
    (import_statement
      source: (string) @import.source
    ) @import.def
    `,
  ],

  typescript: [

    `
    (function_declaration
      name: (identifier) @function.name
    ) @function.def
    `,

    `
    (lexical_declaration
      (variable_declarator
        name: (identifier) @function.name
        value: (arrow_function)
      )
    ) @function.def
    `,

    `
    (class_declaration
      name: (type_identifier) @class.name
    ) @class.def
    `,

    `
    (method_definition
      name: (property_identifier) @method.name
    ) @method.def
    `,

    `
    (interface_declaration
      name: (type_identifier) @interface.name
    ) @interface.def
    `,

    `
    (type_alias_declaration
      name: (type_identifier) @type.name
    ) @type.def
    `,
  ],

  tsx: [

    // function component
    `
    (function_declaration
      name: (identifier) @component.name
    ) @component.def
    `,

    // const App = () => <div />
    `
    (lexical_declaration
      (variable_declarator
        name: (identifier) @component.name
        value: (arrow_function)
      )
    ) @component.def
    `,

    // export const App = () => {}
    `
    (export_statement
      declaration:
        (lexical_declaration
          (variable_declarator
            name: (identifier) @component.name
            value: (arrow_function)
          )
        )
    ) @component.def
    `,

    // hooks
    `
    (call_expression
      function: (identifier) @hook.name
    ) @hook.call
    `,

    // JSX elements
    `
    (jsx_opening_element
      name: (identifier) @jsx.name
    ) @jsx.element
    `
  ],

  python: [

    `
    (function_definition
      name: (identifier) @function.name
    ) @function.def
    `,

    `
    (class_definition
      name: (identifier) @class.name
    ) @class.def
    `,
  ]
};