output "frontend_public_ip" {
  value = data.openstack_networking_floatingip_v2.assign_frontend_ip.address
}

output "api_public_ip" {
  value = openstack_networking_floatingip_v2.api_floating_ip.address
}

output "worker_lb_public_ip" {
  value = data.openstack_networking_floatingip_v2.assign_worker_lb_ip.address
}

output "api_private_ip" {
  value = openstack_compute_instance_v2.api_instance.network[0].fixed_ip_v4
}

output "lb_private_ip" {
  value = openstack_compute_instance_v2.worker_lb_instance.network[0].fixed_ip_v4
}

output "detector_worker_ips" {
  value = [for instance in openstack_compute_instance_v2.detector_instance : instance.network[0].fixed_ip_v4]
}

output "calibrator_worker_ips" {
  value = [for instance in openstack_compute_instance_v2.calibrator_instance : instance.network[0].fixed_ip_v4]
}

output "service_urls" {
  value = {
    frontend = "http://${data.openstack_networking_floatingip_v2.assign_frontend_ip.address}"
    api = "http://${openstack_networking_floatingip_v2.api_floating_ip.address}:8080"
    yolo_api = "http://${openstack_compute_instance_v2.worker_lb_instance.network[0].fixed_ip_v4}:8000"
    calibrator_api = "http://${openstack_compute_instance_v2.worker_lb_instance.network[0].fixed_ip_v4}:8001"
  }
}