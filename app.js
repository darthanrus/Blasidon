const { createApp } = Vue;

createApp({
  data() {
    return {
      count: 0,
      newTask: '',
      nextId: 3,
      tasks: [
        { id: 1, text: 'Plan the website structure', done: false },
        { id: 2, text: 'Add the first feature', done: false }
      ]
    };
  },
  computed: {
    remainingCount() {
      return this.tasks.filter(task => !task.done).length;
    }
  },
  methods: {
    increment() {
      this.count += 1;
    },
    decrement() {
      this.count -= 1;
    },
    reset() {
      this.count = 0;
    },
    addTask() {
      const text = this.newTask.trim();
      if (!text) return;
      this.tasks.push({ id: this.nextId++, text, done: false });
      this.newTask = '';
    },
    removeTask(id) {
      this.tasks = this.tasks.filter(task => task.id !== id);
    }
  }
}).mount('#app');
