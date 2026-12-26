const { Eureka } = require("eureka-js-client");

const eureka = new Eureka({
    instance: {
        app: "ORDER-SERVICE",
        hostName: "localhost",
        ipAddr: "127.0.0.1",
        port: {
            "$": 3001,
            "@enabled": "true"
        },
        vipAddress: "ORDER-SERVICE",
        dataCenterInfo: {
            "@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
            name: "MyOwn"
        }
    },

    eureka: {
        host: "localhost",
        port: 8761,
        servicePath: "/eureka/apps/"
    }
});

eureka.start((error) => {
    if (error) {
        console.log("Eureka registration failed:", error);
    } else {
        console.log("ORDER-SERVICE registered with Eureka");
    }
});