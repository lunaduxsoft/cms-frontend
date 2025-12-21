declare module "@toast-ui/react-image-editor" {
  import { Component } from "react";

  interface ImageEditorProps {
    includeUI: any;
    cssMaxHeight?: number;
    cssMaxWidth?: number;
    selectionStyle?: any;
    usageStatistics?: boolean;
    ref?: any;
  }

  export default class ImageEditor extends Component<ImageEditorProps> {}
}
