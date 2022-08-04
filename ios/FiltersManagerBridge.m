//
//  FiltersManagerBridge.m
//  bluetoothapp
//
//  Created by Kenneth Kouadio on 2022-05-05.
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(FiltersManager, NSObject)

RCT_EXTERN_METHOD(mediumFilter:(NSArray *)rawSignalNSArray success:(RCTResponseSenderBlock *)success)

@end
