import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { NATIVE_FIELD } from "@/components/ui/complex/form/native-input/native-input";

/** ブラウザ標準の選択欄。選択肢が数個で、ポップオーバーを開くほどでもないときに使う */
function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(NATIVE_FIELD, className)} {...props} />;
}

export default NativeSelect;
