export class MinHeap {
  constructor(limit) {
    this.heap = [];
    this.limit = limit;
  }

  getParent(i) { return Math.floor((i - 1) / 2); }
  getLeft(i) { return 2 * i + 1; }
  getRight(i) { return 2 * i + 2; }

  swap(i, j) {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  insert(node) {
    if (this.heap.length < this.limit) {
      this.heap.push(node);
      this.heapifyUp();
    } else if (node.score > this.heap[0].score) {
      this.heap[0] = node;
      this.heapifyDown(0);
    }
  }

  heapifyUp() {
    let i = this.heap.length - 1;
    while (i > 0 && this.heap[i].score < this.heap[this.getParent(i)].score) {
      this.swap(i, this.getParent(i));
      i = this.getParent(i);
    }
  }

  heapifyDown(i) {
    let smallest = i;
    const left = this.getLeft(i);
    const right = this.getRight(i);

    if (left < this.heap.length && this.heap[left].score < this.heap[smallest].score) {
      smallest = left;
    }

    if (right < this.heap.length && this.heap[right].score < this.heap[smallest].score) {
      smallest = right;
    }

    if (smallest !== i) {
      this.swap(i, smallest);
      this.heapifyDown(smallest);
    }
  }

  getTop() {
    return this.heap.sort((a, b) => b.score - a.score);
  }
}