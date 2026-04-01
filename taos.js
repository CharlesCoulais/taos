export default class Taos extends HTMLElement {
  #shadow = this.attachShadow({ mode: "open" });
  #nodes = [];

  get firstChild() {
    return this.#nodes[0];
  }

  constructor() {
    super();

    const observer = new MutationObserver(mutationsList => {
      mutationsList.forEach(mut => this.#addChildNodes(...mut.addedNodes));
    });

    //observer.observe(this.#shadow, { childList: true, /*subtree: true*/ });

    this.append(...this.childNodes);
  }

  #addChildNodes(...addedNodes) {
    if (!addedNodes.length) {
      return;
    }

    const currentNodes = this.#nodes;
    const firstChild = this.firstChild;
    this.#nodes = [...currentNodes, ...addedNodes];

    if (!currentNodes.length && this.parentNode) {
      super.replaceWith(...this.#nodes);
      return;
    }

    if (currentNodes.length && firstChild.parentNode !== this.#shadow) {
      firstChild.replaceWith(...this.#nodes);
      return;
    }
  }

  append(...nodes) {
    const docFrag = nodes.reduce((docFrag, node) => {
      if (node instanceof HTMLTemplateElement) {
        docFrag.append(node.content.cloneNode(true));
      } else {
        docFrag.append(node);
      }
      return docFrag;
    }, document.createDocumentFragment());

    this.#addChildNodes(...docFrag.children)
    this.#shadow.append(docFrag);
  }

  replaceWith(...replacementNodes) {
    //console.log('replaceWith');
    if (this.firstChild.parentNode !== this.#shadow) {
      this.firstChild.replaceWith(...replacementNodes);
    } else if (this.parentNode) {
      super.replaceWith(...replacementNodes);
    }
    this.#shadow.append(...this.#nodes);
  }

  connectedCallback() {
    //console.log('connected');
    if (this.#nodes.length) {
      super.replaceWith(...this.#nodes);
    }
  }

  disconnectedCallback() {
    //console.log('disconnected');
  }

  adoptedCallback() {
    //console.log('adopted');
    if (this.#nodes.length) {
      super.replaceWith(...this.#nodes);
    }
  }
}

export const taosFragment = 'taos-fragment';

customElements.define(taosFragment, Taos);