import { defineStore } from "pinia";

export const useWindowSizeStore = defineStore('windowSizeStore', {
  state : () => ({
    width : 0,
    height : 0,
    // counts every update, so screens lay out again even when the size is the same
    // (the safe areas, notch and home bar, can change without the size changing)
    updates : 0,
  }),
  getters: {
    getWindowSize() {
      //console.log("************    get stored window size -- before return",this.width,this.height)
      return { width : this.width, height : this.height, updates : this.updates }
    }
  },
  actions: {
    updateStoredWindowSize(width, height) {
      //console.log("***** update stored window size ",width,height)
      this.width = width
      this.height = height
      this.updates++
    },
  }

})
