import { Render } from "@puckeditor/core/rsc";
import { config } from "./config";

export default function CmsRender({ data, path }) {
  return <Render config={config} data={data} metadata={{ path }} />;
}
