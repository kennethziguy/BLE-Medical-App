export class ObserverList {
  constructor() {
      this.ECGObserverList = [];
      this.IMUObserverList = [];
      this.SOP2ObserverList = [];
  }

  //add Methods

  addECG(obj) {
      return this.ECGObserverList.push(obj);
  }
  addIMU(obj) {
    return this.IMUObserverList.push(obj);
  }
  addSOP(obj) {
    return this.SOP2ObserverList.push(obj);
}

  //count methods

  countECG() {
      return this.ECGObserverList.length;
  }
  countIMU() {
    return this.IMUObserverList.length;
  }
  countSOP2() {
    return this.SOP2ObserverList.length;
  }

  //get methods  

  getECG(index) {
    if (index > -1 && index < this.ECGObserverList.length) {
        return this.ECGObserverList[index];
    }
  }

  getIMU(index) {
      if (index > -1 && index < this.IMUObserverList.length) {
          return this.IMUObserverList[index];
      }
  }
  getSOP2(index) {
    if (index > -1 && index < this.SOP2ObserverList.length) {
        return this.SOP2ObserverList[index];
    }
  }
  

  // Index methods
  indexECGOf(obj, startIndex) {
      let i = startIndex;

      while (i < this.ECGObserverList.length) {
          if (this.ECGObserverList[i] === obj) {
              return i;
          }
          i++;
      }

      return -1;
  }
  indexIMUOf(obj, startIndex) {
    let i = startIndex;

    while (i < this.IMUObserverList.length) {
        if (this.IMUObserverList[i] === obj) {
            return i;
        }
        i++;
    }

    return -1;
}
  indexSOP2Of(obj, startIndex) {
    let i = startIndex;

    while (i < this.SOP2ObserverList.length) {
        if (this.SOP2ObserverList[i] === obj) {
            return i;
        }
        i++;
    }

    return -1;
  }



// Remove Methods

  removeECGAt(index) {
      this.ECGObserverList.splice(index, 1);
  }
  removeIMUAt(index) {
    this.IMUObserverList.splice(index, 1);
  }
  removeSOP2At(index) {
    this.SOP2ObserverList.splice(index, 1);
  }
  emptyAll(){
    this.ECGObserverList.length = 0;
    this.IMUObserverList.length = 0;
    this.SOP2ObserverList.length = 0;
  }
}

export const SensorDataObserversSubject = (()=>{

    const observers = new ObserverList();

    function stopAllObserversOperations(){
      for (let i = 0; i < observers.countECG(); i++) {
        observers.getECG(i).stopAllOperations();
      }
      for (let i = 0; i < observers.countIMU(); i++) {
        observers.getIMU(i).stopAllOperations();
      }
      for (let i = 0; i < observers.countSOP2(); i++) {
        observers.getSOP2(i).stopAllOperations();
      }
    }
    return{
        addECGObserver(observer) {
            observers.addECG(observer);
          }, 
          addIMUObserver(observer) {
            observers.addIMU(observer);
          },
          addSOP2Observer(observer) {
            observers.addSOP(observer);
          },


          removeECGObserver(observer) {
            observers.removeECGAt(observers.indexECGOf(observer, 0));
          },
          removeIMUObserver(observer) {
            observers.removeIMUAt(observers.indexIMUOf(observer, 0));
          },
          removeSOPObserver(observer) {
            observers.removeSOP2At(observers.indexSOP2Of(observer, 0));
          },
          removeAllObservers(){
            stopAllObserversOperations()

            observers.emptyAll();
          },


          notifyECGObservers(context) {
            const observerCount = observers.countECG();
            for (let i = 0; i < observerCount; i++) {
              observers.getECG(i).updateECG(context);
            }
          },
          notifyIMUObservers(context) {
            const observerCount = observers.countIMU();
            for (let i = 0; i < observerCount; i++) {
              observers.getIMU(i).updateIMU(context);
            }
          },
          notifySOP2Observers(context) {
            const observerCount = observers.countSOP2();
            for (let i = 0; i < observerCount; i++) {
              observers.getSOP2(i).updateSPO2(context);
            }
          }
    }
})()
