import {
  Alignment, Autoformat, AutoImage, AutoLink as AutoLinkPlugin, Autosave, BalloonToolbar,
  BlockQuote, BlockToolbar, Bold, Bookmark,
  ClassicEditor, CloudServices,
  Code, CodeBlock, EditorConfig, Essentials, FindAndReplace, FontBackgroundColor, FontColor,
  FontFamily, FontSize,
  Fullscreen, GeneralHtmlSupport, Heading, Highlight,
  HorizontalLine, HtmlComment, HtmlEmbed, ImageBlock, ImageCaption, ImageEditing, ImageInline,
  ImageInsert, ImageInsertViaUrl, ImageResize, ImageStyle, ImageTextAlternative, ImageToolbar,
  ImageUpload, ImageUtils, Indent, IndentBlock, Italic, Link, LinkImage, List, ListProperties,
  MediaEmbed, Mention, PageBreak, Paragraph,
  PasteFromOffice, PictureEditing, PlainTableOutput, RemoveFormat, ShowBlocks,
  SpecialCharacters, SpecialCharactersArrows, SpecialCharactersCurrency,
  SpecialCharactersEssentials, SpecialCharactersLatin, SpecialCharactersMathematical,
  SpecialCharactersText, Strikethrough, Subscript, Superscript, Table, TableCaption,
  TableCellProperties, TableColumnResize, TableLayout, TableProperties, TableToolbar,
  TextPartLanguage, TextTransformation,
  TodoList, Underline, WordCount
} from 'ckeditor5';
import translations from 'ckeditor5/translations/vi.js';

import { Entity } from '@/app/services/entity';
import { HttpService } from '@/app/services/service';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA, forwardRef, Input,
  NgModule, NO_ERRORS_SCHEMA, ViewEncapsulation
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';

export type CKEditorLicense = '<YOUR_LICENSE_KEY>' | 'GPL' | 'LGPL' | 'MPL';

const DEFAULT_LICENSE_KEY = 'GPL';// '<YOUR_LICENSE_KEY>'|'GPL'|'LGPL' | 'MPL'

const DEFAULT_HEX_COLORS = [
  { color: '#000000', label: 'Black' },
  { color: '#4D4D4D', label: 'Dim grey' },
  { color: '#999999', label: 'Grey' },
  { color: '#E6E6E6', label: 'Light grey' },
  { color: '#FFFFFF', label: 'White', hasBorder: true },
  { color: '#E65C5C', label: 'Red' },
  { color: '#E69C5C', label: 'Orange' },
  { color: '#E6E65C', label: 'Yellow' },
  { color: '#5CE65C', label: 'Green' },
  { color: '#5C5CE6', label: 'Blue' },
  { color: '#A65CE6', label: 'Purple' }
];

@Component( {
  selector: 'ckeditor-custom',
  templateUrl: './ckeditor-custom.component.html',
  styleUrl: './ckeditor-custom.component.scss',
  encapsulation: ViewEncapsulation.None, // cần thiết cho CKEditor styles
  providers: [ {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef( () => CKEditorCustomComponent ),
    multi: true
  } ]
} )
export class CKEditorCustomComponent implements ControlValueAccessor, AfterViewInit {
  @Input() service: HttpService<Entity>;
  @Input() IsError: boolean = false;
  @Input() errorEntity: any = null;
  @Input() IsWarning: boolean = false;
  @Input() warningEntity: any = null;
  @Input() readOnly: boolean = false;
  @Input() placeholder: string = 'Nhập nội dung...';
  @Input() licenseKey: string = DEFAULT_LICENSE_KEY;
  @Input() cloudServicesTokenUrl: string = '';
  @Input() mentionFeeds: any[] = [];
  @Input() value: string;
  @Input() isCell: boolean = false;

  Editor = ClassicEditor;
  ck5Config: EditorConfig = {};
  private ck5EditorInstance: ClassicEditor | null = null;
  isLayoutReady = false;
  isDisabled: boolean = false;

  private onChange: ( value: string ) => void = () => { };
  private onTouched: () => void = () => { };

  constructor( private changeDetector: ChangeDetectorRef ) { }

  ngAfterViewInit() {
    this.initCk5();
  }

  // CKEditor 5 
  private initCk5() {
    this.ck5Config = {
      toolbar: {
        items: [
          'undo', 'redo', '|',
          'sourceEditingEnhanced', 'showBlocks', 'formatPainter', '|',
          'heading', '|',
          'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor', '|',
          'bold', 'italic', 'underline', 'strikethrough',
          'subscript', 'superscript', 'code', 'removeFormat', '|',
          'link', 'insertImage', 'insertTable', 'insertTableLayout',
          'highlight', 'blockQuote', 'codeBlock', 'htmlEmbed', '|',
          'alignment', 'lineHeight', '|',
          'bulletedList', 'numberedList', 'multiLevelList',
          'todoList', 'outdent', 'indent', '|',
          'findAndReplace', 'selectAll',
          'specialCharacters', 'horizontalLine', 'pageBreak', '|',
          'bookmark', 'footnotes', 'tableOfContents', '|',
          'exportPdf', 'exportWord', 'importWord', '|',
          'caseChange', 'textPartLanguage', '|',
          'fullscreen'
        ],
        shouldNotGroupWhenFull: false
      },
      // plugins: [
      //   Alignment, Autoformat, AutoImage, AutoLinkPlugin, Autosave,
      //   BalloonToolbar, BlockQuote, BlockToolbar, Bold, Bookmark,
      //   CKBox, CKBoxImageEdit, CloudServices,
      //   Code, CodeBlock, Essentials,
      //   FindAndReplace, FontBackgroundColor, FontColor,
      //   FontFamily, FontSize,
      //   FullPage, Fullscreen, GeneralHtmlSupport,
      //   Heading, Highlight, HorizontalLine, HtmlComment, HtmlEmbed,
      //   ImageBlock, ImageCaption, ImageEditing, ImageInline,
      //   ImageInsert, ImageInsertViaUrl, ImageResize, ImageStyle,
      //   ImageTextAlternative, ImageToolbar, ImageUpload, ImageUtils,
      //   Indent, IndentBlock, Italic,
      //   Link, LinkImage, List, ListProperties, Markdown,
      //   MediaEmbed, Mention, PageBreak, Paragraph,
      //   PasteFromMarkdownExperimental, PasteFromOffice, PictureEditing,
      //   PlainTableOutput, RemoveFormat, ShowBlocks,
      //   SpecialCharacters, SpecialCharactersArrows, SpecialCharactersCurrency,
      //   SpecialCharactersEssentials, SpecialCharactersLatin,
      //   SpecialCharactersMathematical, SpecialCharactersText,
      //   Strikethrough, Subscript, Superscript,
      //   Table, TableCaption, TableCellProperties, TableColumnResize,
      //   TableLayout, TableProperties, TableToolbar,
      //   TextPartLanguage, TextTransformation,
      //   Title, TodoList, Underline, WordCount
      // ],
      plugins: [
        Alignment, Autoformat, AutoImage, AutoLinkPlugin, Autosave,
        BalloonToolbar, BlockQuote, BlockToolbar, Bold, Bookmark,
        CloudServices, Code, CodeBlock, Essentials,
        FindAndReplace, FontBackgroundColor, FontColor,
        FontFamily, FontSize, Fullscreen, GeneralHtmlSupport,
        Heading, Highlight, HorizontalLine, HtmlComment, HtmlEmbed,
        ImageBlock, ImageCaption, ImageEditing, ImageInline,
        ImageInsert, ImageInsertViaUrl, ImageResize, ImageStyle,
        ImageTextAlternative, ImageToolbar, ImageUpload, ImageUtils,
        Indent, IndentBlock, Italic,
        Link, LinkImage, List, ListProperties,
        MediaEmbed, Mention, PageBreak, Paragraph,
        PasteFromOffice, PictureEditing,
        PlainTableOutput, RemoveFormat, ShowBlocks,
        SpecialCharacters, SpecialCharactersArrows, SpecialCharactersCurrency,
        SpecialCharactersEssentials, SpecialCharactersLatin,
        SpecialCharactersMathematical, SpecialCharactersText,
        Strikethrough, Subscript, Superscript,
        Table, TableCaption, TableCellProperties, TableColumnResize,
        TableLayout, TableProperties, TableToolbar,
        TextPartLanguage, TextTransformation,
        TodoList, Underline, WordCount
      ],
      balloonToolbar: [
        'bold', 'italic', '|', 'link', 'insertImage', '|',
        'bulletedList', 'numberedList'
      ],
      blockToolbar: [
        'fontSize', 'fontColor', 'fontBackgroundColor', '|',
        'bold', 'italic', '|',
        'link', 'insertImage', 'insertTable', '|',
        'bulletedList', 'numberedList', 'outdent', 'indent'
      ],
      cloudServices: { tokenUrl: this.cloudServicesTokenUrl },
      fontBackgroundColor: { colorPicker: { format: 'hex' }, colors: DEFAULT_HEX_COLORS },
      fontColor: { colorPicker: { format: 'hex' }, colors: DEFAULT_HEX_COLORS },
      fontFamily: { supportAllValues: true },
      fontSize: { options: [ 8, 9, 10, 11, 12, 14, 'default', 18, 20, 22, 24, 26, 28, 36, 48, 72 ], supportAllValues: true },
      fullscreen: {
        onEnterCallback: ( container: HTMLElement ) =>
          container.classList.add( 'editor-container', 'editor-container_classic-editor', 'main-container' )
      },
      heading: {
        options: [
          { model: 'paragraph', title: 'Đoạn văn', class: 'ck-heading_paragraph' },
          { model: 'heading1', view: 'h1', title: 'Tiêu đề 1', class: 'ck-heading_heading1' },
          { model: 'heading2', view: 'h2', title: 'Tiêu đề 2', class: 'ck-heading_heading2' },
          { model: 'heading3', view: 'h3', title: 'Tiêu đề 3', class: 'ck-heading_heading3' },
          { model: 'heading4', view: 'h4', title: 'Tiêu đề 4', class: 'ck-heading_heading4' },
          { model: 'heading5', view: 'h5', title: 'Tiêu đề 5', class: 'ck-heading_heading5' },
          { model: 'heading6', view: 'h6', title: 'Tiêu đề 6', class: 'ck-heading_heading6' },
        ]
      },
      htmlSupport: {
        allow: [ {
          name: /^(div|table|tbody|tr|td|span|img|h1|h2|h3|p|a|ul|ol|li)$/,
          styles: true, attributes: true, classes: true
        } ]
      },
      image: {
        toolbar: [
          'toggleImageCaption', 'imageTextAlternative', '|',
          'imageStyle:inline', 'imageStyle:wrapText',
          'imageStyle:breakText', '|',
          'resizeImage', '|', 'ckboxImageEdit'
        ]
      },
      // simpleUpload: {
      //   uploadUrl: this.uploadUrl,
      //   headers: { Authorization: `Bearer ${localStorage.getItem( 'token' )}` }
      // },
      language: 'vi',
      licenseKey: 'GPL',
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: 'https://',
        decorators: {
          toggleDownloadable: {
            mode: 'manual', label: 'Có thể tải xuống',
            attributes: { download: 'file' }
          }
        }
      },
      list: { properties: { styles: true, startIndex: true, reversed: false } },
      mention: {
        feeds: this.mentionFeeds.length
          ? this.mentionFeeds
          : [ { marker: '@', feed: [] } ]
      },
      menuBar: { isVisible: true },
      placeholder: this.placeholder,
      table: {
        contentToolbar: [
          'tableColumn', 'tableRow', 'mergeTableCells',
          'tableProperties', 'tableCellProperties'
        ],
        tableProperties: { borderColors: DEFAULT_HEX_COLORS, backgroundColors: DEFAULT_HEX_COLORS },
        tableCellProperties: { borderColors: DEFAULT_HEX_COLORS, backgroundColors: DEFAULT_HEX_COLORS }
      },
      translations: [ translations ]
    };

    this.isLayoutReady = true;
    this.changeDetector.detectChanges();
  }

  onCk5Ready( editor: ClassicEditor ) {
    this.ck5EditorInstance = editor;

    if ( this.readOnly ) {
      editor.enableReadOnlyMode( 'read-only' );
    }
  }

  onCk5Change( { editor }: any ) {
    const data = editor.getData();
    this.value = data;
    this.onChange( data );
    this.onTouched();
  }

  // ControlValueAccessor
  writeValue( value: string ): void {
    this.value = value ?? '';
    if ( this.ck5EditorInstance ) {
      this.ck5EditorInstance.setData( this.value );
    }
  }

  registerOnChange( fn: any ): void { this.onChange = fn; }
  registerOnTouched( fn: any ): void { this.onTouched = fn; }
  setDisabledState( isDisabled: boolean ): void {
    this.isDisabled = isDisabled;
  }
}

@NgModule( {
  declarations: [ CKEditorCustomComponent ],
  imports: [ CommonModule, FormsModule, CKEditorModule ],
  exports: [ CKEditorCustomComponent ],
  schemas: [ NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA ]
} )
export class CKEditorCustomModule { }
