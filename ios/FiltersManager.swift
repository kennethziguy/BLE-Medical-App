//
//  FiltersManager.swift
//  bluetoothapp
//
//  Created by Kenneth Kouadio on 2022-05-05.
//

import Foundation


@objc(FiltersManager)
class Filters: NSObject, RCTBridgeModule {

  static func moduleName() -> String! {
    return "FiltersManager";
  }
  
  @objc func mediumFilter(_ rawSignalNSArray:NSArray,success:RCTResponseSenderBlock)-> Void{
    var rawSignal = rawSignalNSArray as Array
    var result = [] as Array ;
      var leftIndex:Int = 0
      var rightIndex:Int = rawSignal.count
    
      for i in 0..<rawSignal.count{

          leftIndex =  i <= 100 ? 0:i - 100
  rightIndex =  rawSignal.endIndex - 1 - i <= 100 ? i + (rawSignal.endIndex - 1 - i):i + 100
          let range = Array(rawSignal[leftIndex...rightIndex]) as! [Double]
          let value = calculateMedian(array: range)
        print(value)

          result.append(rawSignal[i] as! Double - value )
      }
    success([result])
  }
  
   func calculateMedian(array: [Double]) -> Double {
     return array.sorted(by: <)[array.count / 2]

  }
  func json(from object:Any) -> String? {
      guard let data = try? JSONSerialization.data(withJSONObject: object, options: []) else {
          return nil
      }
      return String(data: data, encoding: String.Encoding.utf8)
  }

}
