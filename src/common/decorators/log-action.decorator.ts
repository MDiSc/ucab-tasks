/**
 * Decorador de método para registrar una acción antes de ejecutar.
 * Imprime en consola el nombre del método y la fecha actual.
 * @returns Un MethodDecorator aplicable sobre handlers de controlador o métodos de servicio.
 */
export function LogAction(): MethodDecorator {
  return (
    target: Object,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor,
  ) => {
    const original = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const methodName = String(propertyKey);
      console.log(
        `Ejecutando acción ${methodName} en fecha ${new Date().toISOString()}`,
      );
      const result = await original.apply(this, args);
      return result;
    };
    return descriptor;
  };
}
